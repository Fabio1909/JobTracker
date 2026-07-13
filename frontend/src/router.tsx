import { createBrowserRouter } from 'react-router-dom'
import { Layout } from './components/Layout'
import { KanbanView } from './views/kanban/KanbanView'
import { CompaniesView } from './views/companies/CompaniesView'
import { ApplicationDetailView } from './views/applications/ApplicationDetailView'
import { NotesView } from './views/notes/NotesView'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <KanbanView /> },
      { path: 'companies', element: <CompaniesView /> },
      { path: 'applications/:id', element: <ApplicationDetailView /> },
      { path: 'notes', element: <NotesView /> },
      { path: 'notes/:id', element: <NotesView /> },
    ],
  },
])
