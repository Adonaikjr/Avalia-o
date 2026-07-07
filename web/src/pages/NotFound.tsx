import { Link } from 'react-router-dom'
import NotFoundImage from '../assets/404.svg'

function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-200 p-8">
      <div className="card flex w-full max-w-xl flex-col items-center gap-6 py-12 text-center">
        <img src={NotFoundImage} alt="404" className="h-20" />

        <h1 className="text-2xl font-bold text-gray-600">Link não encontrado</h1>

        <p className="text-text-md text-gray-500">
          O link que você está tentando acessar não existe, foi removido ou é
          <br />
          uma URL inválida. Saiba mais em{' '}
          <Link to="/" className="font-semibold text-blue-base underline">
            brev.ly
          </Link>
          .
        </p>
      </div>
    </div>
  )
}

export default NotFound
