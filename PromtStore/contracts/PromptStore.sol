// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title PromptStore
 * @dev AI Prompt Marketplace on Monad
 * @notice Bu sözleşme prompt ilanlarını yönetir ve satın alma işlemlerini gerçekleştirir
 */
contract PromptStore {
    
    // ============ Structs ============
    
    struct Listing {
        uint256 id;
        address seller;
        string title;
        string description;
        string category;
        string previewImage;      // Public preview image IPFS hash
        string encryptedPrompt;   // Encrypted prompt IPFS hash (only accessible after purchase)
        uint256 price;            // Price in wei
        uint256 sales;
        uint256 createdAt;
        bool isActive;
    }
    
    struct License {
        uint256 listingId;
        address buyer;
        uint256 price;
        uint256 acquiredAt;
    }
    
    // ============ State Variables ============
    
    uint256 public listingCounter;
    uint256 public platformFeePercent = 5; // 5% platform fee
    address public owner;
    
    mapping(uint256 => Listing) public listings;
    mapping(address => uint256[]) public sellerListings;
    mapping(address => uint256[]) public buyerLicenses; // Renamed from buyerPurchases
    mapping(uint256 => mapping(address => bool)) public hasLicense; // Renamed from hasPurchased
    
    uint256[] public allListingIds;
    
    // ============ Events ============
    
    event ListingCreated(
        uint256 indexed id,
        address indexed seller,
        string title,
        uint256 price
    );
    
    event ListingUpdated(
        uint256 indexed id,
        string title,
        uint256 price,
        bool isActive
    );
    
    event LicenseAcquired( // Renamed from PromptPurchased
        uint256 indexed listingId,
        address indexed buyer,
        address indexed seller,
        uint256 price
    );
    
    event FundsWithdrawn(address indexed seller, uint256 amount);
    
    // ============ Modifiers ============
    
    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this");
        _;
    }
    
    modifier onlySeller(uint256 _listingId) {
        require(listings[_listingId].seller == msg.sender, "Only seller can modify");
        _;
    }
    
    modifier listingExists(uint256 _listingId) {
        require(listings[_listingId].id != 0, "Listing does not exist");
        _;
    }
    
    // ============ Constructor ============
    
    constructor() {
        owner = msg.sender;
    }
    
    // ============ Main Functions ============
    
    /**
     * @dev Create a new prompt listing
     * @param _title Title of the prompt
     * @param _description Description of the prompt
     * @param _category Category (ChatGPT, Midjourney, DALL-E, etc.)
     * @param _previewImage IPFS hash of preview image
     * @param _encryptedPrompt IPFS hash of encrypted prompt content
     * @param _price Price in wei
     */
    function createListing(
        string memory _title,
        string memory _description,
        string memory _category,
        string memory _previewImage,
        string memory _encryptedPrompt,
        uint256 _price
    ) external returns (uint256) {
        require(bytes(_title).length > 0, "Title required");
        require(_price > 0, "Price must be greater than 0");
        
        listingCounter++;
        uint256 newId = listingCounter;
        
        listings[newId] = Listing({
            id: newId,
            seller: msg.sender,
            title: _title,
            description: _description,
            category: _category,
            previewImage: _previewImage,
            encryptedPrompt: _encryptedPrompt,
            price: _price,
            sales: 0,
            createdAt: block.timestamp,
            isActive: true
        });
        
        sellerListings[msg.sender].push(newId);
        allListingIds.push(newId);
        
        emit ListingCreated(newId, msg.sender, _title, _price);
        
        return newId;
    }
    
    /**
     * @dev Buy a license for a prompt
     * @param _listingId ID of the listing to purchase
     */
    function buyLicense(uint256 _listingId) external payable listingExists(_listingId) {
        Listing storage listing = listings[_listingId];
        
        require(listing.isActive, "Listing is not active");
        require(!hasLicense[_listingId][msg.sender], "License already acquired");
        require(msg.value >= listing.price, "Insufficient payment");
        
        // Calculate fees
        uint256 platformFee = (listing.price * platformFeePercent) / 100;
        uint256 sellerAmount = listing.price - platformFee;
        
        // Transfer to seller
        (bool success, ) = payable(listing.seller).call{value: sellerAmount}("");
        require(success, "Transfer to seller failed");
        
        // Update state
        listing.sales++;
        hasLicense[_listingId][msg.sender] = true;
        buyerLicenses[msg.sender].push(_listingId);
        
        emit LicenseAcquired(_listingId, msg.sender, listing.seller, listing.price);
        
        // Refund excess payment
        if (msg.value > listing.price) {
            (bool refundSuccess, ) = payable(msg.sender).call{value: msg.value - listing.price}("");
            require(refundSuccess, "Refund failed");
        }
    }
    
    /**
     * @dev Get encrypted prompt (only for buyers)
     * @param _listingId ID of the listing
     */
    function getPromptContent(uint256 _listingId) external view listingExists(_listingId) returns (string memory) {
        require(
            hasLicense[_listingId][msg.sender] || listings[_listingId].seller == msg.sender,
            "Not authorized to view prompt"
        );
        return listings[_listingId].encryptedPrompt;
    }
    
    /**
     * @dev Update listing
     */
    function updateListing(
        uint256 _listingId,
        string memory _title,
        string memory _description,
        uint256 _price,
        bool _isActive
    ) external onlySeller(_listingId) listingExists(_listingId) {
        Listing storage listing = listings[_listingId];
        
        if (bytes(_title).length > 0) listing.title = _title;
        if (bytes(_description).length > 0) listing.description = _description;
        if (_price > 0) listing.price = _price;
        listing.isActive = _isActive;
        
        emit ListingUpdated(_listingId, _title, _price, _isActive);
    }
    
    // ============ View Functions ============
    
    /**
     * @dev Get all active listings
     */
    function getActiveListings() external view returns (Listing[] memory) {
        uint256 activeCount = 0;
        
        // Count active listings
        for (uint256 i = 0; i < allListingIds.length; i++) {
            if (listings[allListingIds[i]].isActive) {
                activeCount++;
            }
        }
        
        // Create array of active listings
        Listing[] memory activeListings = new Listing[](activeCount);
        uint256 index = 0;
        
        for (uint256 i = 0; i < allListingIds.length; i++) {
            if (listings[allListingIds[i]].isActive) {
                activeListings[index] = listings[allListingIds[i]];
                index++;
            }
        }
        
        return activeListings;
    }
    
    /**
     * @dev Get listings by seller
     */
    function getSellerListings(address _seller) external view returns (Listing[] memory) {
        uint256[] memory ids = sellerListings[_seller];
        Listing[] memory result = new Listing[](ids.length);
        
        for (uint256 i = 0; i < ids.length; i++) {
            result[i] = listings[ids[i]];
        }
        
        return result;
    }
    
    /**
     * @dev Get licenses by buyer
     */
    function getBuyerLicenses(address _buyer) external view returns (Listing[] memory) {
        uint256[] memory ids = buyerLicenses[_buyer];
        Listing[] memory result = new Listing[](ids.length);
        
        for (uint256 i = 0; i < ids.length; i++) {
            result[i] = listings[ids[i]];
        }
        
        return result;
    }
    
    /**
     * @dev Check if user has a license
     */
    function checkLicense(uint256 _listingId, address _buyer) external view returns (bool) {
        return hasLicense[_listingId][_buyer];
    }
    
    /**
     * @dev Get single listing
     */
    function getListing(uint256 _listingId) external view returns (Listing memory) {
        return listings[_listingId];
    }
    
    /**
     * @dev Get total listings count
     */
    function getTotalListings() external view returns (uint256) {
        return listingCounter;
    }
    
    // ============ Admin Functions ============
    
    function setPlatformFee(uint256 _feePercent) external onlyOwner {
        require(_feePercent <= 20, "Fee too high");
        platformFeePercent = _feePercent;
    }
    
    function withdrawPlatformFees() external onlyOwner {
        uint256 balance = address(this).balance;
        require(balance > 0, "No fees to withdraw");
        
        (bool success, ) = payable(owner).call{value: balance}("");
        require(success, "Withdrawal failed");
        
        emit FundsWithdrawn(owner, balance);
    }
    
    // ============ Receive ============
    
    receive() external payable {}
}
