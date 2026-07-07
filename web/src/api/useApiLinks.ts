import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  linksApi,
  type CreateLinkInput,
  type Link,
  type UpdateLinkInput,
} from './links'

const LINKS_KEY = ['links'] as const

export function useApiLinks() {
  const queryClient = useQueryClient()

  const linksQuery = useQuery({
    queryKey: LINKS_KEY,
    queryFn: linksApi.get,
  })

  const invalidate = () => queryClient.invalidateQueries({ queryKey: LINKS_KEY })

  const createMutation = useMutation({
    mutationFn: linksApi.create,
    onSuccess: invalidate,
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateLinkInput }) =>
      linksApi.update(id, data),
    onSuccess: invalidate,
  })

  const deleteMutation = useMutation({
    mutationFn: linksApi.delete,
    onSuccess: invalidate,
  })

  return {
    // estado da listagem (cache do react-query)
    links: linksQuery.data ?? [],
    isLoading: linksQuery.isLoading,
    error: linksQuery.error,

    // métodos
    get: () =>
      queryClient.fetchQuery({ queryKey: LINKS_KEY, queryFn: linksApi.get }),
    find: (id: string) =>
      queryClient.fetchQuery<Link>({
        queryKey: [...LINKS_KEY, id],
        queryFn: () => linksApi.find(id),
      }),
    create: (data: CreateLinkInput) => createMutation.mutateAsync(data),
    update: (id: string, data: UpdateLinkInput) =>
      updateMutation.mutateAsync({ id, data }),
    delete: (id: string) => deleteMutation.mutateAsync(id),

    // estados das mutations
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
  }
}
