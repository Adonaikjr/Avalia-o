import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link as RouterLink } from 'react-router-dom'
import { toast } from 'sonner'
import { linksApi, useApiLinks } from '../api'
import Button from '../components/Button'
import Input from '../components/Input'
import Logo from '../assets/Logo.svg'
import CopyIcon from '../assets/icons/Copy.svg'
import DownloadSimpleIcon from '../assets/icons/DownloadSimple.svg'
import TrashIcon from '../assets/icons/Trash.svg'

// Schema de validação com Zod
const linkFormSchema = z.object({
  originalUrl: z
    .string()
    .min(1, 'Link original é obrigatório')
    .url('Por favor, insira uma URL válida')
    .regex(/^https?:\/\//, 'A URL deve começar com http:// ou https://'),
  shortenedUrl: z
    .string()
    .min(1, 'Alias é obrigatório')
    .regex(/^[a-zA-Z0-9_-]+$/, 'Apenas letras, números, hífen e underscore'),
})

type LinkFormData = z.infer<typeof linkFormSchema>

function BrewlyLogo() {
  return (
    <div className="flex items-center gap-2">
      <img src={Logo} alt="logo.svg" height={120} width={120}/>
    </div>
  )
}

function LinkIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-12 w-12 text-gray-400" fill="none" aria-hidden>
      <path d="M10 7H7.75C6.7835 7 6 7.7835 6 8.75V16.25C6 17.2165 6.7835 18 7.75 18H15.25C16.2165 18 17 17.2165 17 16.25V14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M12 12L18 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M14 6H18V10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

function Home() {
  const {
    links,
    isLoading,
    create,
    delete: removeLink,
    isCreating,
  } = useApiLinks()

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setError,
    watch,
  } = useForm<LinkFormData>({
    resolver: zodResolver(linkFormSchema),
    mode: 'onChange',
  })

  const originalUrlValue = watch('originalUrl')
  const shortenedUrlValue = watch('shortenedUrl')
  const isFormFilled = Boolean(originalUrlValue?.trim() && shortenedUrlValue?.trim())

  const onSubmit = async (data: LinkFormData) => {
    try {
      await create({
        originUrl: data.originalUrl,
        shortUrl: data.shortenedUrl,
      })
      reset()
    } catch (error) {
      setError('shortenedUrl', {
        message: error instanceof Error ? error.message : 'Erro ao criar link',
      })
    }
  }

  const [isExporting, setIsExporting] = useState(false)

  const handleDownloadCSV = async () => {
    if (links.length === 0 || isExporting) return

    setIsExporting(true)
    try {
      const { reportUrl } = await linksApi.exportCsv()
      window.open(reportUrl, '_blank')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Erro ao exportar CSV')
    } finally {
      setIsExporting(false)
    }
  }

  const handleCopy = async (shortUrl: string) => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/${shortUrl}`)
      toast.success('Link copiado!', {
        description: `${window.location.host}/${shortUrl} foi copiado para a área de transferência`,
      })
    } catch {
      toast.error('Não foi possível copiar o link')
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await removeLink(id)
      toast.success('Link excluído com sucesso!')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Erro ao excluir link')
    }
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-100 to-gray-200 p-8">
      <div className="mx-auto w-full max-w-6xl space-y-8">
        {/* Header com logo */}
        <div className="flex items-center justify-between">
          <BrewlyLogo />
        </div>

        {/* Layout principal */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Card Novo link */}
          <div className="card flex flex-col gap-6">
            <h1 className="text-2xl font-bold text-gray-600">Novo link</h1>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-2">
              <Input
                label="Link original"
                placeholder="www.exemplo.com.br"
                {...register('originalUrl')}
                error={errors.originalUrl}
                visualState={originalUrlValue ? 'active' : 'default'}
              />

              <div className="w-full space-y-1">
                <label className="block text-text-xs font-semibold uppercase tracking-[0.08em] text-gray-400">
                  Link encurtado
                </label>
                <div className="flex h-8 items-center overflow-hidden rounded-md border border-gray-300 bg-gray-100 transition-colors duration-150 focus-within:ring-2 focus-within:ring-blue-base/25">
                  <span className="shrink-0 pl-3 text-text-sm text-gray-500">{`${window.location.host}/`}</span>
                  <input
                    className="h-full flex-1 border-0 bg-transparent px-0 text-text-sm text-gray-600 placeholder:text-gray-400 focus-visible:outline-none"
                    placeholder="alias"
                    {...register('shortenedUrl')}
                  />
                </div>
                {errors.shortenedUrl && (
                  <p className="flex items-center gap-1 text-text-xs text-danger">
                    <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none">
                      <path d="M12 4.5L20.25 19H3.75L12 4.5Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
                      <path d="M12 9V13" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                      <path d="M12 16.5H12.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                    {errors.shortenedUrl.message}
                  </p>
                )}
              </div>

              <Button
                label={isCreating ? 'Salvando...' : 'Salvar link'}
                variant="primary"
                visualState={isFormFilled && !isCreating ? 'default' : 'disabled'}
                type="submit"
                className="w-full"
              />
            </form>
          </div>

          {/* Card Meus links */}
          <div className="card flex flex-col gap-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-2xl font-bold text-gray-600">Meus links</h2>
              {links.length > 0 && (
                <Button
                  label={isExporting ? 'Gerando CSV...' : 'Baixar CSV'}
                  variant="secondary"
                  visualState={isExporting ? 'disabled' : 'default'}
                  icon={<img src={DownloadSimpleIcon} alt="" className="h-4 w-4" />}
                  onClick={handleDownloadCSV}
                  className="w-full sm:w-auto"
                />
              )}
            </div>

            {links.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <LinkIcon />
                <p className="mt-4 text-text-sm font-semibold uppercase tracking-[0.08em] text-gray-400">
                  {isLoading ? 'Carregando links...' : 'Ainda não existem links cadastrados'}
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {links.map((link) => (
                  <div
                    key={link.id}
                    className="flex flex-col gap-3 rounded-md border border-gray-300 bg-gray-100 p-3 text-text-sm sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                  >
                    <div className="flex min-w-0 flex-col gap-0.5 sm:flex-1">
                      <RouterLink
                        to={`/${link.shortUrl}`}
                        className="truncate font-semibold text-blue-base hover:underline"
                      >
                        {`${window.location.origin}/${link.shortUrl}`}
                      </RouterLink>
                      <p className="truncate text-gray-500">{link.originUrl}</p>
                      <span className="text-text-sm text-gray-500 sm:hidden">
                        {link.accessCount} acessos
                      </span>
                    </div>

                    <div className="flex shrink-0 items-center justify-end gap-4">
                      <span className="hidden whitespace-nowrap text-text-sm text-gray-500 sm:inline">
                        {link.accessCount} acessos
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          title="Copiar link"
                          onClick={() => handleCopy(link.shortUrl)}
                          className="flex h-8 w-8 items-center justify-center rounded-md border border-transparent bg-gray-200 transition-colors hover:border-blue-base"
                        >
                          <img src={CopyIcon} alt="Copiar" className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          title="Excluir link"
                          onClick={() => handleDelete(link.id)}
                          className="flex h-8 w-8 items-center justify-center rounded-md border border-transparent bg-gray-200 transition-colors hover:border-danger"
                        >
                          <img src={TrashIcon} alt="Excluir" className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Home
