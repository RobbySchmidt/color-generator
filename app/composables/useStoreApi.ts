import type { Category, Product, ProductQuery, User } from "~/types/store"

const BASE_URL = "https://api.escuelajs.co/api/v1"

/**
 * Thin wrapper around the Platzi Fake Store API.
 * All returned data is untrusted — only ever render it, never execute it.
 */
export function useStoreApi() {
  function buildQuery(query: ProductQuery = {}): Record<string, string | number> {
    const params: Record<string, string | number> = {}
    if (query.offset != null)
      params.offset = query.offset
    if (query.limit != null)
      params.limit = query.limit
    if (query.title)
      params.title = query.title
    if (query.categoryId)
      params.categoryId = query.categoryId
    if (query.price_min != null)
      params.price_min = query.price_min
    if (query.price_max != null)
      params.price_max = query.price_max
    return params
  }

  const getProducts = (query: ProductQuery = {}) =>
    $fetch<Product[]>(`${BASE_URL}/products`, { query: buildQuery(query) })

  const getProduct = (id: number | string) =>
    $fetch<Product>(`${BASE_URL}/products/${id}`)

  const getCategories = () =>
    $fetch<Category[]>(`${BASE_URL}/categories`)

  const getProductsByCategory = (categoryId: number, query: ProductQuery = {}) =>
    $fetch<Product[]>(`${BASE_URL}/categories/${categoryId}/products`, {
      query: buildQuery(query),
    })

  const getUsers = (limit = 10) =>
    $fetch<User[]>(`${BASE_URL}/users`, { query: { limit } })

  return {
    getProducts,
    getProduct,
    getCategories,
    getProductsByCategory,
    getUsers,
  }
}
