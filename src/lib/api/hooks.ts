import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { apiGet, apiPatch, apiPost } from '@/lib/api/client';
import type {
  CustomerEvent,
  CustomerProfileResponse,
  CustomersResponse,
  Experiment,
  FunnelResponse,
  OverviewResponse,
  ReportDetailResponse,
  ReportsResponse,
} from '@/lib/types';

export function useOverview(error = false) {
  return useQuery({
    queryFn: () =>
      apiGet<OverviewResponse>(`/api/overview${error ? '?error=true' : ''}`),
    queryKey: ['overview', error],
  });
}

export function useFunnels(params: URLSearchParams) {
  return useQuery({
    queryFn: () => apiGet<FunnelResponse>(`/api/funnels?${params.toString()}`),
    queryKey: ['funnels', params.toString()],
  });
}

export function useExperiments(params: URLSearchParams) {
  return useQuery({
    queryFn: () =>
      apiGet<Experiment[]>(`/api/experiments?${params.toString()}`),
    queryKey: ['experiments', params.toString()],
  });
}

export function useCreateExperiment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ExperimentFormPayload) =>
      apiPost<Experiment, ExperimentFormPayload>('/api/experiments', payload),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['experiments'] }),
  });
}

export function useSaveExperimentNote(experimentId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (note: string) =>
      apiPatch<Experiment, { note: string }>(
        `/api/experiments/${experimentId}/notes`,
        {
          note,
        },
      ),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['experiments'] }),
  });
}

export function useCustomers(params: URLSearchParams) {
  return useQuery({
    queryFn: () =>
      apiGet<CustomersResponse>(`/api/customers?${params.toString()}`),
    queryKey: ['customers', params.toString()],
  });
}

export function useCustomerProfile(
  customerId: string | undefined,
  error = false,
) {
  return useQuery({
    enabled: Boolean(customerId),
    queryFn: () =>
      apiGet<CustomerProfileResponse>(
        `/api/customers/${customerId}${error ? '?error=true' : ''}`,
      ),
    queryKey: ['customer', customerId, error],
  });
}

export function useSaveCustomerNote(customerId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (note: string) =>
      apiPost<CustomerEvent, { note: string }>(
        `/api/customers/${customerId}/notes`,
        {
          note,
        },
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['customer', customerId],
      });
    },
  });
}

export function useReports(error = false) {
  return useQuery({
    queryFn: () =>
      apiGet<ReportsResponse>(`/api/reports${error ? '?error=true' : ''}`),
    queryKey: ['reports', error],
  });
}

export function useReportDetail(reportId: string | undefined, error = false) {
  return useQuery({
    enabled: Boolean(reportId),
    queryFn: () =>
      apiGet<ReportDetailResponse>(
        `/api/reports/${reportId}${error ? '?error=true' : ''}`,
      ),
    queryKey: ['report', reportId, error],
  });
}

export type ExperimentFormPayload = Pick<
  Experiment,
  | 'audience'
  | 'endDate'
  | 'hypothesis'
  | 'metric'
  | 'name'
  | 'owner'
  | 'startDate'
>;
