import Link from "next/link";

export default function NotFound() {
  return (
    <section className="make-band">
      <h1>That page isn&apos;t here</h1>
      <p>The link may be old, or the loop may have been renamed.</p>
      <Link href="/#library" className="solid">See all loops</Link>
    </section>
  );
}
