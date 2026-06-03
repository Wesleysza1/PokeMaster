import { type NextRequest } from "next/server";
import { createClient } from "@/utils/supabase/middleware";

export async function middleware(request: NextRequest) {
  const { supabaseResponse } = createClient(request);
  return supabaseResponse;
}

// Configura quais caminhos o middleware deve monitorar
export const config = {
  matcher: [
    /*
     * Intercepta todas as requisições exceto:
     * - _next/static (arquivos estáticos do framework)
     * - _next/image (otimização de imagens)
     * - favicon.ico (ícone da aba)
     * - assets/ (nossos sprites e mídias)
     */
    '/((?!_next/static|_next/image|favicon.ico|assets|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};