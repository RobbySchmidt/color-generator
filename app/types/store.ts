// Shared types for the Platzi Fake Store API
// Docs: https://fakeapi.platzi.com/
//
// NOTE: this API is a public, writable sandbox. Treat every string field
// (titles, names, descriptions, image URLs) as UNTRUSTED user input.
// Never execute or eval any value coming from it — only render it as text.

export interface Category {
  id: number
  name: string
  slug: string
  image: string
  creationAt?: string
  updatedAt?: string
}

export interface Product {
  id: number
  title: string
  slug: string
  price: number
  description: string
  category: Category
  images: string[]
  creationAt?: string
  updatedAt?: string
}

export interface User {
  id: number
  email: string
  password?: string
  name: string
  role: string
  avatar: string
  creationAt?: string
  updatedAt?: string
}

export interface CartItem {
  id: number
  title: string
  price: number
  image: string
  category: string
  quantity: number
}

export interface ProductQuery {
  offset?: number
  limit?: number
  title?: string
  categoryId?: number
  price_min?: number
  price_max?: number
}
