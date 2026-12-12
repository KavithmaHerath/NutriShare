
import { Link } from 'react-router-dom'

const NotFoundPage = () => {
  return (
    <main className="grid min-h-[65vh] place-items-center px-5 text-center">
      <div>
        <p className="text-7xl font-extrabold text-green-700">404</p>
        <h1 className="mt-4 text-3xl font-bold text-[#173d2b]">
          Page Not Found
        </h1>
        <p className="mt-3 text-gray-600">
          Sorry, the page you are looking for does not exist.
        </p>
        <Link
          to="/"
          className="mt-7 inline-block rounded-lg bg-green-700 px-6 py-3 font-bold text-white"
        >
          Return Home
        </Link>
      </div>
    </main>
  )
}

export default NotFoundPage
