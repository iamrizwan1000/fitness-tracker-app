declare module '@env' {
  /** Origin only, no path: e.g. `https://fitness-app.ddev.site` or `http://192.168.1.5:8080` */
  export const API_BASE_URL: string | undefined;
  /** Default `/api/v1` — must match Laravel routes */
  export const API_PREFIX: string | undefined;
  export const PRODUCTION_API_URL: string | undefined;
  export const FORCE_PRODUCTION_API: string | undefined;
  export const USE_PHYSICAL_DEVICE_LOCAL: string | undefined;
  export const LOCAL_MACHINE_IP: string | undefined;
  /** For artisan / simple local stacks (not DDEV https hostname). Default `8000`. */
  export const LOCAL_API_PORT: string | undefined;
  export const API_TIMEOUT_MS: string | undefined;
}
