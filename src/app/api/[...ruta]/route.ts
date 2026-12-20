import { enrutarApi } from "../../_composicion/api"

/** BFF: el navegador solo habla con `/api`; aquí se valida, se aplica la sesión y se llama a Supabase. */
export { enrutarApi as DELETE, enrutarApi as GET, enrutarApi as PATCH, enrutarApi as POST, enrutarApi as PUT }
