import './globals.css'

export const metadata = {
  title: 'TaskFlow',
  description: 'Task Management App',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}