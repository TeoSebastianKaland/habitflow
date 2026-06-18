import { describe, it, expect, vi, beforeEach } from "vitest"
import { render, screen } from "@testing-library/react"
import { MemoryRouter, Route, Routes } from "react-router-dom"
import { ProtectedRoute } from "./ProtectedRoute"
import * as useAuthModule from "@/features/auth/useAuth"

vi.mock("@/features/auth/useAuth")

function mockAuth(value: {
  isConfigured: boolean
  isLoading: boolean
  session: unknown
}) {
  vi.mocked(useAuthModule.useAuth).mockReturnValue(
    value as unknown as ReturnType<typeof useAuthModule.useAuth>,
  )
}

function renderProtected() {
  return render(
    <MemoryRouter initialEntries={["/dashboard"]}>
      <Routes>
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<div>Protected content</div>} />
        </Route>
        <Route path="/login" element={<div>Login screen</div>} />
      </Routes>
    </MemoryRouter>,
  )
}

describe("ProtectedRoute", () => {
  beforeEach(() => vi.clearAllMocks())

  it("renders the outlet when configured and authenticated", () => {
    mockAuth({ isConfigured: true, isLoading: false, session: { user: {} } })
    renderProtected()
    expect(screen.getByText("Protected content")).toBeInTheDocument()
  })

  it("redirects to login when there is no session", () => {
    mockAuth({ isConfigured: true, isLoading: false, session: null })
    renderProtected()
    expect(screen.getByText("Login screen")).toBeInTheDocument()
    expect(screen.queryByText("Protected content")).not.toBeInTheDocument()
  })

  it("redirects to login when Supabase is not configured", () => {
    mockAuth({ isConfigured: false, isLoading: false, session: { user: {} } })
    renderProtected()
    expect(screen.getByText("Login screen")).toBeInTheDocument()
  })

  it("shows a loader (no redirect) while auth resolves", () => {
    mockAuth({ isConfigured: true, isLoading: true, session: null })
    renderProtected()
    expect(screen.queryByText("Protected content")).not.toBeInTheDocument()
    expect(screen.queryByText("Login screen")).not.toBeInTheDocument()
  })
})
