import { apiSlice } from '../../app/api/apiSlice'

const paramsFor = params => {
    const search = new URLSearchParams()
    Object.entries(params || {}).forEach(([key, value]) => { if (value) search.set(key, value) })
    return search.toString() ? `?${search}` : ''
}

export const repairsApiSlice = apiSlice.injectEndpoints({
    endpoints: builder => ({
        getPublicServices: builder.query({ query: () => '/public/services', providesTags: ['Service'] }),
        getPublicParts: builder.query({ query: () => '/public/parts' }),
        getPublicBusiness: builder.query({ query: () => '/public/business', providesTags: ['Business'] }),
        getPublicReviews: builder.query({ query: () => '/public/reviews', providesTags: ['Review'] }),
        getAvailability: builder.query({ query: date => `/public/availability?date=${encodeURIComponent(date)}` }),
        submitRepairRequest: builder.mutation({ query: body => ({ url: '/public/repairs', method: 'POST', body }) }),
        getTrackedRepair: builder.query({ query: code => `/public/repairs/${encodeURIComponent(code)}` }),
        decideRepairQuote: builder.mutation({ query: ({ code, decision }) => ({ url: `/public/repairs/${encodeURIComponent(code)}/quote`, method: 'POST', body: { decision } }) }),
        submitReview: builder.mutation({ query: body => ({ url: '/public/reviews', method: 'POST', body }) }),
        getDashboardStats: builder.query({ query: () => '/dashboard', providesTags: ['Dashboard', 'Repair', 'Inventory'] }),
        getRepairs: builder.query({ query: params => `/repairs${paramsFor(params)}`, providesTags: result => result ? [...result.map(({ _id }) => ({ type: 'Repair', id: _id })), { type: 'Repair', id: 'LIST' }] : [{ type: 'Repair', id: 'LIST' }] }),
        updateRepair: builder.mutation({ query: ({ id, ...body }) => ({ url: `/repairs/${id}`, method: 'PATCH', body }), invalidatesTags: ['Repair', 'Dashboard', 'Invoice', 'Notification'] }),
        getServices: builder.query({ query: () => '/services', providesTags: ['Service'] }),
        getBusinessProfile: builder.query({ query: () => '/settings/business', providesTags: ['Business'] }),
        updateBusinessProfile: builder.mutation({ query: body => ({ url: '/settings/business', method: 'PATCH', body }), invalidatesTags: ['Business'] }),
        saveService: builder.mutation({ query: body => { const { _id, id, ...fields } = body; const serviceId = id || _id; return { url: '/services', method: serviceId ? 'PATCH' : 'POST', body: { ...fields, id: serviceId } } }, invalidatesTags: ['Service'] }),
        archiveService: builder.mutation({ query: id => ({ url: `/services/${id}`, method: 'DELETE' }), invalidatesTags: ['Service'] }),
        getInventory: builder.query({ query: () => '/inventory', providesTags: ['Inventory'] }),
        saveInventoryPart: builder.mutation({ query: body => { const { _id, id, ...fields } = body; const partId = id || _id; return { url: '/inventory', method: partId ? 'PATCH' : 'POST', body: { ...fields, id: partId } } }, invalidatesTags: ['Inventory', 'Dashboard'] }),
        archiveInventoryPart: builder.mutation({ query: id => ({ url: `/inventory/${id}`, method: 'DELETE' }), invalidatesTags: ['Inventory'] }),
        getReviews: builder.query({ query: () => '/reviews', providesTags: ['Review'] }),
        moderateReview: builder.mutation({ query: ({ id, approved }) => ({ url: `/reviews/${id}`, method: 'PATCH', body: { approved } }), invalidatesTags: ['Review'] }),
        getInvoices: builder.query({ query: () => '/invoices', providesTags: ['Invoice'] }),
        updateInvoice: builder.mutation({ query: ({ id, ...body }) => ({ url: `/invoices/${id}`, method: 'PATCH', body }), invalidatesTags: ['Invoice', 'Dashboard'] }),
        getNotifications: builder.query({ query: () => '/notifications', providesTags: ['Notification'] }),
        markNotificationRead: builder.mutation({ query: id => ({ url: `/notifications/${id}`, method: 'PATCH', body: {} }), invalidatesTags: ['Notification'] })
    })
})

export const {
    useGetPublicServicesQuery, useGetPublicBusinessQuery, useGetPublicReviewsQuery, useGetPublicPartsQuery, useGetAvailabilityQuery,
    useSubmitRepairRequestMutation, useGetTrackedRepairQuery, useDecideRepairQuoteMutation,
    useSubmitReviewMutation, useGetDashboardStatsQuery, useGetRepairsQuery, useUpdateRepairMutation,
    useGetServicesQuery, useGetBusinessProfileQuery, useUpdateBusinessProfileMutation, useSaveServiceMutation, useArchiveServiceMutation,
    useGetInventoryQuery, useSaveInventoryPartMutation, useArchiveInventoryPartMutation,
    useGetReviewsQuery, useModerateReviewMutation, useGetInvoicesQuery, useUpdateInvoiceMutation,
    useGetNotificationsQuery, useMarkNotificationReadMutation
} = repairsApiSlice
