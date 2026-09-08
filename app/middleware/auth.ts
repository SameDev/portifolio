export default defineNuxtRouteMiddleware((to, from) => {
  if (process.server) return

  const token = localStorage.getItem('auth_token')

  if (!token && to.path.startsWith('/admin') && to.path !== '/admin/login') {
    return navigateTo('/admin/login')
  }

  if (token && to.path === '/admin/login') {
    return navigateTo('/admin/dashboard')
  }
})
