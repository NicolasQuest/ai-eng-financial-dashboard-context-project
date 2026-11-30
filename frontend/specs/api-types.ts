/** API response types for the date-filter, alerts, and B2B/B2C comparison features. */

/** Facet values and dataset date bounds returned by `GET /api/metrics/facets`. */
export interface FacetsResponse {
  /** Operation types present in the dataset; each value is `income` or `outcome`. */
  operation_types: Array<"income" | "outcome">;
  /** Business lines present in the dataset; each value is `B2B` or `B2C`. */
  business_types: Array<"B2B" | "B2C">;
  /** Categories present in the dataset: `suppliers`, `sales`, `operational`, `administrative`, or `others`. */
  categories: Array<
    "suppliers" | "sales" | "operational" | "administrative" | "others"
  >;
  /** Earliest date in the full dataset, formatted as `YYYY-MM-DD`. */
  min_date: string;
  /** Latest date in the full dataset, formatted as `YYYY-MM-DD`. */
  max_date: string;
}

/** One detected outcome-spending alert returned by `GET /api/metrics/alerts`. */
export interface AlertEntry {
  /** Aggregation period label; format depends on `group_by` (`YYYY-MM-DD`, `YYYY-Www`, or `YYYY-MM`). */
  period: string;
  /** Recorded outcome total for the period, as a numeric amount. */
  outcome_total: number;
  /** Average outcome amount of preceding periods according to the API calculation. */
  baseline_average: number;
  /** Increase over the baseline as a decimal ratio; for example, `0.3` means 30%. */
  increase_ratio: number;
}

/** Array response from `GET /api/metrics/alerts`; an empty array means no alerts matched. */
export type AlertsResponse = AlertEntry[];

/** One category total returned by `GET /api/metrics/categories/top`. */
export interface CategoryEntry {
  /** Category name: `suppliers`, `sales`, `operational`, `administrative`, or `others`. */
  category: "suppliers" | "sales" | "operational" | "administrative" | "others";
  /** Operation type represented by this entry; `income` or `outcome`. */
  operation_type: "income" | "outcome";
  /** Sum of movement amounts for this category and operation type, as a numeric amount. */
  total_amount: number;
}

/** Array response from `GET /api/metrics/categories/top`; may contain fewer items than the requested limit. */
export type TopCategoriesResponse = CategoryEntry[];
