
import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

/*
 * Automatically scrolls to the top whenever
 * the user navigates to another route.
 */
function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'instant',
    })
  }, [pathname])

  return null
}

export default ScrollToTop
