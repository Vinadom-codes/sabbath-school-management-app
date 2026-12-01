
import Hero from "../components/Hero"
import SummaryCards from "../components/Cards"


const Homepage = () => {
  return (
    <main id="main" className="ml-0 min-h-screen min-w-0 bg-slate-50 px-4 py-6 sm:px-6 lg:ml-20 lg:px-8">
      <Hero />
      <SummaryCards />
    </main>
  )
}

export default Homepage
