import type { Metadata } from "next";
import { Editor } from "@/components/Editor";
import { MY_LOOP } from "@/lib/loops";

export const metadata: Metadata = { title: "Make your own loop" };

export default function Page() {
  return <Editor slug={MY_LOOP} />;
}
