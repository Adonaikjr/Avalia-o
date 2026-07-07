import { useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import { linksApi } from '../api'
import LogoIcon from '../assets/Logo_Icon.svg'
import NotFound from './NotFound'

function Redirect() {
  const { shortUrl } = useParams<{ shortUrl: string }>()
  const [originUrl, setOriginUrl] = useState<string | null>(null)
  const [notFound, setNotFound] = useState(false)
  const hasRun = useRef(false)

  useEffect(() => {
    if (!shortUrl || hasRun.current) return
    hasRun.current = true

    linksApi
      .accessByShortUrl(shortUrl)
      .then((link) => {
        setOriginUrl(link.originUrl)
        window.location.replace(link.originUrl)
      })
      .catch(() => setNotFound(true))
  }, [shortUrl])

  if (notFound) {
    return <NotFound />
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-200 p-8">
      <div className="card flex w-full max-w-xl flex-col items-center gap-6 py-12 text-center">
        <img src={LogoIcon} alt="brev.ly" className="h-12 w-12" />

        <h1 className="text-2xl font-bold text-gray-600">Redirecionando...</h1>

        <div className="space-y-1 text-text-md text-gray-500">
          <p>O link será aberto automaticamente em alguns instantes.</p>
          <p>
            Não foi redirecionado?{' '}
            {originUrl ? (
              <a
                href={originUrl}
                className="font-semibold text-blue-base underline"
              >
                Acesse aqui
              </a>
            ) : (
              <span className="font-semibold text-blue-base underline">
                Acesse aqui
              </span>
            )}
          </p>
        </div>
      </div>
    </div>
  )
}

export default Redirect
