import { useContext } from 'react'
import { ThemeContext } from '../context/themeContextObject'

export default function useTheme() {
  return useContext(ThemeContext)
}