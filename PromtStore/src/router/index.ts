import { createRouter, createWebHistory } from 'vue-router'
import Home from '@/views/Home.vue'
import Marketplace from '@/views/Marketplace.vue'
import Profile from '@/views/Profile.vue'
import Seller from '@/views/Seller.vue'
import ProductDetail from '@/views/ProductDetail.vue'
import CreateListing from '@/views/CreateListing.vue'
import MyPurchases from '@/views/MyPurchases.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: Home
    },
    {
      path: '/marketplace',
      name: 'marketplace',
      component: Marketplace
    },
    {
      path: '/profile',
      name: 'profile',
      component: Profile
    },
    {
      path: '/seller',
      name: 'seller',
      component: Seller
    },
    {
      path: '/product/:id',
      name: 'product',
      component: ProductDetail
    },
    {
      path: '/prompt/:id',
      name: 'prompt-detail',
      component: ProductDetail
    },
    {
      path: '/create-listing',
      name: 'create-listing',
      component: CreateListing
    },
    {
      path: '/my-purchases',
      name: 'my-purchases',
      component: MyPurchases
    }
  ]
})

export default router
