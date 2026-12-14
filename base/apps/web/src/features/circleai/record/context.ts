import { createContext, useContext } from 'react'

export const RecordContext = createContext<{ open: () => void; status: React.ReactNode }>({ open: () => {}, status: null })
export const useRecord = () => useContext(RecordContext)
