/** Query parameter types for the date-filter, alerts, and category endpoints. */

/** Optional inclusive date bounds used to filter API results. */
export interface DateRangeFilter {
  /** Inclusive start date, formatted as `YYYY-MM-DD`; omit when no lower bound is requested. */
  start_date?: string;
  /** Inclusive end date, formatted as `YYYY-MM-DD`; omit when no upper bound is requested. */
  end_date?: string;
}

/** Query parameters accepted by `GET /api/metrics/alerts`. */
export interface AlertsParams extends DateRangeFilter {
  /** Alert threshold as a decimal ratio; API minimum is `0`, default is `0.3`, with no maximum declared. */
  threshold?: number;
}

/** Query parameters accepted by `GET /api/metrics/categories/top`. */
export interface TopCategoriesParams extends DateRangeFilter {
  /** Operation type to rank; valid values are `income` and `outcome` (API default: `outcome`). */
  operation_type?: "income" | "outcome";
  /** Maximum number of category entries; valid integers are `1`–`20` (API default: `5`). */
  limit?: number;
  /** Business line to segment the query by; `B2B` or `B2C`. Omit to include both. */
  business_type?: "B2B" | "B2C";
}
