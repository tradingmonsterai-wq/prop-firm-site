import Link from "next/link";
import { Empty } from "@/components/ui";

export default function NotFound() {
  return <Empty title="This page doesn't exist"><p><Link href="/">Go to the directory</Link></p></Empty>;
}
