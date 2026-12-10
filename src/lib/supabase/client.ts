import { createBrowserClient } from "@supabase/ssr";
import { supabaseKey, supabaseUrl } from "./env";

/** Browser client: used only for photo uploads, which go straight to Storage (RLS checks the workspace). */
export const createClient = () => createBrowserClient(supabaseUrl, supabaseKey);
