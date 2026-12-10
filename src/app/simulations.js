// The list of simulations. To add a new one: build its page, then add an entry here.
// The homepage cards, the navigation and the routes all read from this list.
//
//   status 'available' : needs `path` (like '/explorer') and `Page`
//   status 'soon'      : shown as a placeholder card, no page yet

import {
  ConvolutionPreview, FourierPreview, FunctionPreview, VectorFieldPreview,
} from '../components/previews/previews.jsx'
import ExplorerPage from '../pages/ExplorerPage.jsx'
import ConvolutionPage from '../pages/ConvolutionPage.jsx'
import FourierPage from '../pages/FourierPage.jsx'

export const SIMULATIONS = [
  {
    id: 'explorer',
    title: 'Function Explorer',
    navLabel: 'Explorer',
    summary: 'Type any equation and every constant in it becomes a slider. See what amplitude, frequency and phase really do.',
    status: 'available',
    path: '/explorer',
    Page: ExplorerPage,
    Preview: FunctionPreview,
  },
  {
    id: 'fourier',
    title: 'Fourier Series',
    navLabel: 'Fourier',
    summary: 'Build a square wave out of sines, one harmonic at a time, and watch the approximation sharpen.',
    status: 'available',
    path: '/fourier',
    Page: FourierPage,
    Preview: FourierPreview,
  },
  {
    id: 'convolution',
    title: 'Convolution',
    summary: 'Slide one function across another and watch the area of overlap accumulate into a new curve.',
    status: 'available',
    path: '/convolution',
    Page: ConvolutionPage,
    Preview: ConvolutionPreview,
  },
  {
    id: 'vector-fields',
    title: 'Vector Fields',
    summary: 'See how flow, rotation and spreading emerge from a field of arrows.',
    status: 'soon',
    Preview: VectorFieldPreview,
  },
]