import ChessBoard15x15 from "@/components/chess-board-15x15"

export default function Chess15Page() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-slate-800 mb-2">15×15 Chess Board</h1>
          <p className="text-slate-600">Single piece at center - move anywhere!</p>
          <div className="mt-4 space-x-4">
            <a href="/" className="text-blue-600 hover:text-blue-800 underline">
              ← Back to 8×8 Board
            </a>
          </div>
        </div>
        <ChessBoard15x15 />
      </div>
    </main>
  )
}
