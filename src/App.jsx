import React from 'react'
import LogoMarquee from './components/LogoMarquee'
import ClientTestimonials from './components/ClientTestimonials'
import '../src/styles/Global.css'
import GeethamLuxuryCursor from './components/GeethamLuxuryCursor'
import Footer from './components/Footer'

const App = () => {
  return (
    <>
    <GeethamLuxuryCursor/>
    <ClientTestimonials/>
    <LogoMarquee/>
    <Footer/>
    </>
  )
}

export default App