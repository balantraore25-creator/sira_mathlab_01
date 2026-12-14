import { apiSlice } from "../../app/api/apiSlice"
import { clearOfflineData } from "../offline/dataSaver"
import type { User } from "../../types"
import { clearUser, setUser } from "./authSlice"
import type { LoginDto, MessageResponse, RegisterDto, RegisterResponse, ResetPasswordDto } from "./types"

/** Réponses { success, message?, user } de /auth/login */
interface AuthEnvelope {
  success: boolean
  message?: string
  user: User
}

/** /auth/session : user vaut null pour un visiteur anonyme */
interface SessionEnvelope {
  success: boolean
  user: User | null
}

export const authApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getMe: builder.query<User | null, void>({
      query: () => "/auth/session",
      transformResponse: (res: SessionEnvelope) => res.user,
      providesTags: ["Auth"],
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled
          if (data) dispatch(setUser(data))
        } catch {
          // Utilisateur non connecté : rien à faire
        }
      },
    }),

    login: builder.mutation<User, LoginDto>({
      query: (body) => ({ url: "/auth/login", method: "POST", body }),
      transformResponse: (res: AuthEnvelope) => res.user,
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled
          dispatch(setUser(data))
        } catch {
          // L'erreur est exposée par le hook de la mutation
        }
      },
      invalidatesTags: ["Auth"],
    }),

    // L'inscription ne pose pas de cookie : le formulaire enchaîne avec login()
    register: builder.mutation<RegisterResponse, RegisterDto>({
      query: (body) => ({ url: "/auth/register", method: "POST", body }),
    }),

    // Réponse volontairement identique que l'adresse existe ou non
    forgotPassword: builder.mutation<MessageResponse, { email: string }>({
      query: (body) => ({ url: "/auth/forgot-password", method: "POST", body }),
    }),

    resetPassword: builder.mutation<MessageResponse, ResetPasswordDto>({
      query: (body) => ({ url: "/auth/reset-password", method: "POST", body }),
    }),

    verifyEmail: builder.mutation<MessageResponse, { token: string }>({
      query: (body) => ({ url: "/auth/verify-email", method: "POST", body }),
      // L'utilisateur connecté passe à « adresse vérifiée » : on relit la session
      invalidatesTags: ["Auth"],
    }),

    resendVerification: builder.mutation<MessageResponse, void>({
      query: () => ({ url: "/auth/resend-verification", method: "POST" }),
    }),

    logout: builder.mutation<void, void>({
      query: () => ({ url: "/auth/logout", method: "POST" }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled
        } finally {
          dispatch(clearUser())
          clearOfflineData()
          // Vide tout le cache : aucune donnée de l'ancien utilisateur ne reste
          dispatch(apiSlice.util.resetApiState())
        }
      },
    }),
  }),
})

export const {
  useGetMeQuery,
  useLoginMutation,
  useRegisterMutation,
  useLogoutMutation,
  useForgotPasswordMutation,
  useResetPasswordMutation,
  useVerifyEmailMutation,
  useResendVerificationMutation,
} = authApi
