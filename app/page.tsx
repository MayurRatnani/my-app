import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gray-100 text-center">
      <h1 className="text-4xl font-bold mb-4">This is Home Page</h1>

      <Link
        href="/contact"
        className="text-white bg-blue-600 px-5 py-2 rounded-lg hover:bg-blue-700 transition"
      >
        Go to Contact Page
      </Link>
    </div>
  );
}
