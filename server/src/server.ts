import cors from '@fastify/cors'
import fastify from 'fastify'
import {
  hasZodFastifySchemaValidationErrors,
  serializerCompiler,
  validatorCompiler,
} from 'fastify-type-provider-zod'
import { env } from './env'
import { linksRoutes } from './routes/links.routes'

const app = fastify()

app.setValidatorCompiler(validatorCompiler)
app.setSerializerCompiler(serializerCompiler)

app.setErrorHandler((error, _request, reply) => {
  if (hasZodFastifySchemaValidationErrors(error)) {
    return reply.status(400).send({
      message: 'Erro de validação',
      issues: error.validation,
    })
  }

  if (
    error instanceof Error &&
    'statusCode' in error &&
    typeof error.statusCode === 'number' &&
    error.statusCode < 500
  ) {
    return reply.status(error.statusCode).send({ message: error.message })
  }

  console.error(error)
  return reply.status(500).send({ message: 'Erro interno do servidor' })
})

await app.register(cors, {
  origin: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
})

app.get('/health', () => ({ status: 'ok' }))

await app.register(linksRoutes)

await app.listen({ port: env.PORT, host: '0.0.0.0' })

console.log(`🚀 HTTP server rodando em http://localhost:${env.PORT}`)
