export interface QueryParams {
    page?: number;
    per_page?: number;
    sort?: string;
    filter?: Record<string, string | number | boolean | null | undefined>;
}

export function buildQueryUrl(basePath: string, params: QueryParams = {}): string {
    const search = new URLSearchParams();

    if (params.page && params.page > 0) {
        search.set('page', String(params.page));
    }

    if (params.per_page && params.per_page > 0) {
        search.set('per_page', String(params.per_page));
    }

    if (params.sort && params.sort.trim() !== '') {
        search.set('sort', params.sort.trim());
    }

    if (params.filter) {
        for (const [key, value] of Object.entries(params.filter)) {
            if (value === undefined || value === null || value === '') {
                continue;
            }
            search.set(`filter[${key}]`, String(value));
        }
    }

    const qs = search.toString();
    return qs ? `${basePath}?${qs}` : basePath;
}
