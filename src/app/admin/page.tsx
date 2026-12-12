import type { Metadata } from "next";
import AdminApp from "./AdminApp";

export const metadata: Metadata = { title: "SARA777 Admin" };

export default function Page() {
  return <AdminApp />;
}
