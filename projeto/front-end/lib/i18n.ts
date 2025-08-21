// i18n.ts
export type Language = "en" | "pt"

export interface Translations {
  // Navigation
  about: string
  team: string
  login: string
  logout: string
  dashboard: string
  profile: string
  admin: string
  home: string

  // Landing Page
  heroTitle: string
  heroSubtitle: string
  getStarted: string
  learnMore: string

  // Challenge Section
  challengeTitle: string
  challengeSubtitle: string
  criticalStats: string
  criticalStatsDesc: string
  earlyDetection: string
  earlyDetectionDesc: string
  preventionFocus: string
  preventionFocusDesc: string

  // How It Works
  howItWorksTitle: string
  howItWorksSubtitle: string
  realTimeMonitoring: string
  realTimeMonitoringDesc: string
  riskAssessment: string
  riskAssessmentDesc: string
  earlyAlerts: string
  earlyAlertsDesc: string

  // Team Section
  teamTitle: string
  teamSubtitle: string
  computerScience: string
  userAccountsFrontEnd: string
  worksheetDevelopment: string
  vicenteDescription: string
  joaoMonteiroDescription: string
  joaoRiveraDescription: string
  rodrigoDescription: string
  manuelDescription: string
  universityText: string
  universityName: string

  // Auth Section
  joinTitle: string
  joinSubtitle: string
  welcomeTitle: string
  username: string
  password: string
  email: string
  fullName: string
  phone: string
  signIn: string
  register: string
  createAccount: string
  signUp: string
  enterCredentials: string
  createYourAccount: string

  // Account Types
  accountType: string
  selectAccountType: string
  regularUser: string
  adherentLandowner: string
  partnerOperator: string
  regularUserDesc: string
  adherentLandownerDesc: string
  partnerOperatorDesc: string
  partnerOrganization: string

  // Password validation
  passwordRequirements: string
  passwordsDoNotMatch: string
  passwordValid: string
  passwordTooShort: string
  passwordMissingUppercase: string
  passwordMissingLowercase: string
  passwordMissingDigit: string
  passwordMissingSpecial: string
  confirmPassword: string

  // Messages
  loginSuccessful: string
  loginFailed: string
  registrationSuccessful: string
  registrationFailed: string
  signingIn: string
  creatingAccount: string
  agreeToHelp: string

  // Dashboard
  worksheetManagement: string
  worksheetManagementDesc: string
  viewWorksheets: string
  mapView: string
  importWorksheet: string
  operations: string
  searchWorksheets: string
  refresh: string
  noWorksheetsFound: string
  loadingWorksheets: string

  // Operations
  adjudicateWorksheet: string
  adjudicateWorksheetDesc: string
  selectWorksheet: string
  entityAccount: string
  delegationDate: string
  startDate: string
  endDate: string
  adjudicate: string
  adjudicationSuccess: string

  // Common
  id: string
  actions: string
  delete: string
  view: string
  cancel: string
  confirm: string
  success: string
  error: string
  loading: string
  save: string
  close: string
  edit: string
  back: string

  // Footer
  quickLinks: string
  contact: string
  allRightsReserved: string

  // Home page specific
  redirectingToDashboard: string
  loggedOutSuccessfully: string
  youAreLoggedInAs: string
  withRole: string

  // Language
  language: string

  selectPartnerOrganization: string
  searchPartners: string
  noPartnersFound: string

  // Partner Panel specific
  partnerPanel: string
  partnerPanelContent: string
  approvalRequests: string
  operatorUsername: string
  operatorPartner: string
  noApprovalRequests: string
  accept: string
  reject: string

  // New translations for user-dropdown
  adminPanel: string
  operatorPanel: string
  aiChat: string

  // New translations for profile page
  profileSettings: string
  manageAccountSettings: string
  profileInformation: string
  updateProfileInfo: string
  usernameCannotBeChanged: string
  emailCannotBeChanged: string
  enterFullName: string
  enterPhoneNumber: string
  address: string
  enterAddress: string
  postalCode: string
  enterPostalCode: string
  role: string
  accountStatus: string
  updating: string
  updateProfile: string
  profileUpdateSuccess: string
  failedToUpdateProfile: string
  profilePicture: string
  uploadProfilePicture: string
  profilePictureLoaded: string
  dropImageHere: string
  releaseToUpload: string
  dragAndDropOrClick: string
  supportedFormats: string
  maxSize: string
  recommendedSize: string
  uploadingYourPicture: string
  chooseFile: string
  deleting: string
  deletePicture: string
  profilePictureUploadSuccess: string
  failedToUploadPicture: string
  profilePictureDeleteSuccess: string
  failedToDeletePicture: string
  security: string
  changePassword: string
  updatePasswordSecurity: string
  currentPassword: string
  enterCurrentPassword: string
  newPassword: string
  enterNewPassword: string
  confirmNewPassword: string
  confirmYourNewPassword: string
  passwordMeetsRequirements: string
  passwordDoesNotMeetRequirements: string
  passwordAndConfirmationDoNotMatch: string
  changing: string
  passwordChangeSuccess: string
  failedToChangePassword: string
  deleteAccount: string
  deleteAccountDesc: string
  deleteAccountWarning: string
  deleteAccountConfirm: string
  accountDeletionRequested: string
  accountDeletionSuccess: string
  failedToDeleteAccount: string
  loadingProfile: string

  // New translations for AI Chat page
  backToHome: string
  aiChatTitle: string
  chatError: string
  failedToGetResponse: string
  you: string
  aiAssistant: string
  typeYourMessage: string
  send: string
  pleaseSelectImageFile: string
  imageMustBeSmaller: string
  pleaseDropImageFile: string
}

export const translations: Record<Language, Translations> = {
  en: {
    // Navigation
    about: "About",
    team: "Team",
    login: "Login",
    logout: "Logout",
    dashboard: "Dashboard",
    profile: "Profile",
    admin: "Admin",
    home: "Home",

    // Landing Page
    heroTitle: "Protecting Portugal's Forests",
    heroSubtitle:
        "Watch Tower is an innovative platform dedicated to preventing fires through intelligent analysis and reorganization of the territory. By combining geographic data, partnerships with companies and councils, and good practices in rural land management, we help communities and authorities to make landscapes more resilient and less vulnerable to fire. Together, we build a safer and more sustainable future.",
    getStarted: "Get Started",
    learnMore: "Learn More",

    // Challenge Section
    challengeTitle: "The Challenge We Face",
    challengeSubtitle:
        "Portugal faces significant wildfire risks, with thousands of hectares burned annually. Our mission is to change that through early detection and prevention.",
    criticalStats: "Critical Statistics",
    criticalStatsDesc:
        "Over 100,000 hectares of Portuguese forest are lost to wildfires each year, threatening biodiversity and communities.",
    earlyDetection: "Abandoned territory",
    earlyDetectionDesc:
        "Our system can detect fire risks up to 24 hours before ignition, giving authorities crucial time to respond.",
    preventionFocus: "Climate change",
    preventionFocusDesc: "Portugal is one of the most climate-vulnerable countries in Europe.",

    // How It Works
    howItWorksTitle: "How Watch Tower Works",
    howItWorksSubtitle:
        "Our comprehensive system combines multiple data sources and seeks engagement from different types of users:",
    realTimeMonitoring: "Land owners",
    realTimeMonitoringDesc:
        "Do you have land that you are not using? Give it to the council so that it can be used for actions that reduce the risk of fires — safely, without complications.",
    riskAssessment: "Partner operators",
    riskAssessmentDesc:
        "Are you a partner company? Use Watch Tower to receive clear and efficient guidance on preventive works on the assigned land.",
    earlyAlerts: "Active citizens",
    earlyAlertsDesc:
        "Stay up to date with fire prevention interventions and works in your area. Check what is happening around you and follow developments in the area.",

    // Team Section
    teamTitle: "Meet NovaMinds Team",
    teamSubtitle:
        "Computer Science students from Faculdade de Ciências e Tecnologia da Universidade Nova de Lisboa working together to protect Portugal's natural heritage through innovative technology.",
    computerScience: "Computer Science",
    userAccountsFrontEnd: "User Accounts & Front End",
    worksheetDevelopment: "Worksheet Development",
    vicenteDescription:
        "Specializes in user authentication systems and frontend development, ensuring secure and intuitive user experiences.",
    joaoMonteiroDescription:
        "Expert in user interface design and account management systems, creating seamless user interactions.",
    joaoRiveraDescription:
        "Focuses on developing comprehensive worksheet systems for data collection and analysis in fire prevention.",
    rodrigoDescription:
        "Specializes in creating advanced worksheet functionalities and data management systems for environmental monitoring.",
    manuelDescription:
        "Expert in worksheet architecture and database integration, ensuring robust data handling capabilities.",
    universityText: "All team members are pursuing their Bachelor's degree in",
    universityName: "Faculdade de Ciências e Tecnologia da Universidade Nova de Lisboa",

    // Auth Section
    joinTitle: "Join Watch Tower",
    joinSubtitle: "Get access to our fire prevention platform and help protect Portugal's forests.",
    welcomeTitle: "Welcome to Watch Tower!",
    username: "Username",
    password: "Password",
    email: "Email",
    fullName: "Full Name",
    phone: "Phone Number",
    signIn: "Sign In",
    register: "Register",
    createAccount: "Create Account",
    signUp: "Sign Up",
    enterCredentials: "Enter your credentials to access your account",
    createYourAccount: "Create your account to get started",

    // Account Types
    accountType: "Account Type",
    selectAccountType: "Select account type",
    regularUser: "Regular User (RU)",
    adherentLandowner: "Adherent Landowner User (ADLU)",
    partnerOperator: "Partner Operator (PO)",
    regularUserDesc: "Basic account for forest fire monitoring and alerts",
    adherentLandownerDesc: "For landowners participating in fire prevention programs",
    partnerOperatorDesc: "For organizations partnering in fire prevention efforts",
    partnerOrganization: "Partner Organization",

    // Password validation
    passwordRequirements: "Password does not meet all requirements",
    passwordsDoNotMatch: "Passwords do not match",
    passwordValid: "Valid",
    passwordTooShort: "8-32 characters long",
    passwordMissingUppercase: "At least one uppercase letter (A-Z)",
    passwordMissingLowercase: "At least one lowercase letter (a-z)",
    passwordMissingDigit: "At least one digit (0-9)",
    passwordMissingSpecial: "At least one special character (;,:?!.)",
    confirmPassword: "Confirm Password",

    // Messages
    loginSuccessful: "Login successful! Redirecting...",
    loginFailed: "Login failed. Please check your credentials.",
    registrationSuccessful: "Registration successful! Please login.",
    registrationFailed: "Registration failed. Please try again.",
    signingIn: "Signing In...",
    creatingAccount: "Creating Account",
    agreeToHelp: "By joining, you agree to help protect Portugal's forests.",

    // Dashboard
    worksheetManagement: "Worksheet Management",
    worksheetManagementDesc: "Manage and view forest management worksheets.",
    viewWorksheets: "View Worksheets",
    mapView: "Map View",
    importWorksheet: "Import Worksheet",
    operations: "Operations",
    searchWorksheets: "Search Worksheets",
    refresh: "Refresh",
    noWorksheetsFound: "No worksheets found",
    loadingWorksheets: "Loading worksheets...",

    // Operations
    adjudicateWorksheet: "Adjudicate Worksheet",
    adjudicateWorksheetDesc: "Assign worksheets to partner accounts for execution.",
    selectWorksheet: "Select Worksheet",
    entityAccount: "Entity Account",
    delegationDate: "Delegation Date",
    startDate: "Start Date",
    endDate: "End Date",
    adjudicate: "Adjudicate",
    adjudicationSuccess: "Worksheet adjudicated successfully",

    // Common
    id: "ID",
    actions: "Actions",
    delete: "Delete",
    view: "View",
    cancel: "Cancel",
    confirm: "Confirm",
    success: "Success",
    error: "Error",
    loading: "Loading",
    save: "Save",
    close: "Close",
    edit: "Edit",
    back: "Back",

    // Footer
    quickLinks: "Quick Links",
    contact: "Contact",
    allRightsReserved: "All rights reserved",

    // Home page specific
    redirectingToDashboard: "Redirecting to your dashboard...",
    loggedOutSuccessfully: "Logged out successfully!",
    youAreLoggedInAs: "You are logged in as",
    withRole: "with role",

    // Language
    language: "en",
    selectPartnerOrganization: "Select Partner Organization",
    searchPartners: "Search Partners",
    noPartnersFound: "No partners found",

    // Partner Panel specific
    partnerPanel: "Partner Panel",
    partnerPanelContent:
        "This panel allows system administrators to review and manage requests from Partner Operators seeking to associate with a Partner Organization.",
    approvalRequests: "Approval Requests",
    operatorUsername: "Username",
    operatorPartner: "Partner",
    noApprovalRequests: "No approval requests found.",
    accept: "Accept",
    reject: "Reject",

    // New translations for user-dropdown
    adminPanel: "Admin Panel",
    operatorPanel: "Operator Panel",
    aiChat: "AI Chat",

    // New translations for profile page
    profileSettings: "Profile Settings",
    manageAccountSettings: "Manage your Watch Tower account settings and preferences.",
    profileInformation: "Profile Information",
    updateProfileInfo: "Update your personal information and preferences for Watch Tower.",
    usernameCannotBeChanged: "Username cannot be changed",
    emailCannotBeChanged: "Email cannot be changed",
    enterFullName: "Enter your full name",
    enterPhoneNumber: "Enter your phone number (e.g., +351 xxx xxx xxx)",
    address: "Address",
    enterAddress: "Enter your address in Portugal",
    postalCode: "Postal Code",
    enterPostalCode: "Enter your postal code (e.g., 1200-001)",
    role: "Role",
    accountStatus: "Account Status",
    updating: "Updating",
    updateProfile: "Update Profile",
    profileUpdateSuccess: "Profile updated successfully!",
    failedToUpdateProfile: "Failed to update profile",
    profilePicture: "Profile Picture",
    uploadProfilePicture: "Upload and manage your profile picture for Watch Tower.",
    profilePictureLoaded: "🖼️ Profile picture loaded",
    dropImageHere: "Drop your image here!",
    releaseToUpload: "Release to upload your new profile picture",
    dragAndDropOrClick: "Drag and drop an image here, or click to select",
    supportedFormats: "• Supported: JPG, PNG, GIF, WebP",
    maxSize: "• Max size: 5MB",
    recommendedSize: "• Recommended: 400x400px",
    uploadingYourPicture: "Uploading your picture...",
    chooseFile: "Choose File",
    deleting: "Deleting",
    deletePicture: "Delete Picture",
    profilePictureUploadSuccess: "Profile picture uploaded successfully!",
    failedToUploadPicture: "Failed to upload profile picture",
    profilePictureDeleteSuccess: "Profile picture deleted successfully!",
    failedToDeletePicture: "Failed to delete profile picture",
    security: "Security",
    changePassword: "Change Password",
    updatePasswordSecurity: "Update your password to keep your Watch Tower account secure.",
    currentPassword: "Current Password",
    enterCurrentPassword: "Enter your current password",
    newPassword: "New Password",
    enterNewPassword: "Enter your new password",
    confirmNewPassword: "Confirm New Password",
    confirmYourNewPassword: "Confirm your new password",
    passwordMeetsRequirements: "✓ Password meets all requirements",
    passwordDoesNotMeetRequirements: "Password does not meet all requirements.",
    passwordAndConfirmationDoNotMatch: "New password and confirmation don't match.",
    changing: "Changing",
    passwordChangeSuccess: "Password changed successfully!",
    failedToChangePassword: "Failed to change password",
    deleteAccount: "Delete Account",
    deleteAccountDesc:
        "Permanently delete your Watch Tower account and all associated data. This action is irreversible.",
    deleteAccountWarning:
        "Deleting your account is a permanent action and cannot be undone. All your data will be permanently removed.",
    deleteAccountConfirm: "I understand the implications and want to delete my account.",
    accountDeletionRequested: "Account deletion requested",
    accountDeletionSuccess:
        "Your account deletion request has been submitted. You will be logged out shortly.",
    failedToDeleteAccount: "Failed to request account deletion",
    loadingProfile: "Loading profile...",

    // New translations for AI Chat page
    backToHome: "Back to Home",
    aiChatTitle: "AI Chat",
    chatError: "Chat error",
    failedToGetResponse: "Failed to get response",
    you: "You",
    aiAssistant: "AI Assistant",
    typeYourMessage: "Type your message…",
    send: "Send",
    pleaseSelectImageFile: "Please select an image file.",
    imageMustBeSmaller: "Image must be smaller than 5MB.",
    pleaseDropImageFile: "Please drop an image file.",
  },
  pt: {
    // Navigation
    about: "Sobre",
    team: "Equipa",
    login: "Entrar",
    logout: "Sair",
    dashboard: "Painel",
    profile: "Perfil",
    admin: "Admin",
    home: "Início",

    // Landing Page
    heroTitle: "A proteger as Florestas de Portugal",
    heroSubtitle:
        "A Watch Tower é uma plataforma inovadora dedicada à prevenção de incêndios através da análise e reorganização inteligente do território. Combinando dados geográficos, parcerias com empresas e câmaras e boas práticas de gestão do espaço rural, ajudamos comunidades e autoridades a tornarem as paisagens mais resilientes e menos vulneráveis ao fogo. Juntos, construímos um futuro mais seguro e sustentável.",
    getStarted: "Começar",
    learnMore: "Saber Mais",

    // Challenge Section
    challengeTitle: "O Desafio que Enfrentamos",
    challengeSubtitle:
        "Portugal enfrenta riscos significativos de incêndios florestais, com milhares de hectares queimados anualmente. A nossa missão é mudar isso através da reorganização do território.",
    criticalStats: "Estatísticas Críticas",
    criticalStatsDesc:
        "Mais de 100.000 hectares de floresta portuguesa são perdidos para incêndios florestais a cada ano, ameaçando a biodiversidade e as comunidades.",
    earlyDetection: "Território abandonado",
    earlyDetectionDesc:
        "3 milhões de hectares em Portugal são considerados terrenos sem uso definido, incluindo baldios e áreas abandonadas.",
    preventionFocus: "Alterações climáticas",
    preventionFocusDesc: "Portugal é um dos países da Europa mais vulneráveis às alterações climáticas.",

    // How It Works
    howItWorksTitle: "Como Funciona a Watch Tower",
    howItWorksSubtitle:
        "O nosso sistema abrangente combina múltiplas fontes de dados e procura a aderência de diferentes tipos de utilizadores:",
    realTimeMonitoring: "Donos de terrenos",
    realTimeMonitoringDesc:
        "Tens terrenos que não usas? Cede-os à câmara para que sejam aproveitados em ações que reduzem o risco de incêndios — com segurança, sem complicações.",
    riskAssessment: "Operadores parceiros",
    riskAssessmentDesc:
        "És de uma empresa parceira? Usa a Watch Tower para receber orientações claras e eficientes sobre as obras de prevenção nos terrenos atribuídos.",
    earlyAlerts: "Cidadãos ativos",
    earlyAlertsDesc:
        "Fica a par das intervenções e obras de prevenção de incêndios na tua zona. Consulta o que está a acontecer à tua volta e acompanha a evolução do território.",

    // Team Section
    teamTitle: "Conheça a Equipa NovaMinds",
    teamSubtitle:
        "Estudantes de Ciências da Computação da Faculdade de Ciências e Tecnologia da Universidade Nova de Lisboa trabalhando juntos para proteger o património natural de Portugal através de tecnologia inovadora.",
    computerScience: "Ciências da Computação",
    userAccountsFrontEnd: "Contas de Utilizador & Front End",
    worksheetDevelopment: "Desenvolvimento de Fichas",
    vicenteDescription:
        "Especializa-se em sistemas de autenticação de utilizadores e desenvolvimento frontend, garantindo experiências de utilizador seguras e intuitivas.",
    joaoMonteiroDescription:
        "Especialista em design de interface de utilizador e sistemas de gestão de contas, criando interações de utilizador perfeitas.",
    joaoRiveraDescription:
        "Foca-se no desenvolvimento de sistemas abrangentes de fichas para recolha e análise de dados na prevenção de incêndios.",
    rodrigoDescription:
        "Especializa-se na criação de funcionalidades avançadas de fichas e sistemas de gestão de dados para monitorização ambiental.",
    manuelDescription:
        "Especialista em arquitetura de fichas e integração de bases de dados, garantindo capacidades robustas de manuseamento de dados.",
    universityText: "Todos os membros da equipa estão a cursar a licenciatura em",
    universityName: "Faculdade de Ciências e Tecnologia da Universidade Nova de Lisboa",

    // Auth Section
    joinTitle: "Junte-se à Watch Tower",
    joinSubtitle:
        "Obtenha acesso à nossa plataforma de prevenção de incêndios e ajude a proteger as florestas de Portugal.",
    welcomeTitle: "Bem-vindo à Watch Tower!",
    username: "Nome de Utilizador",
    password: "Palavra-passe",
    email: "Email",
    fullName: "Nome Completo",
    phone: "Número de Telefone",
    signIn: "Entrar",
    register: "Registar",
    createAccount: "Criar Conta",
    signUp: "Registar",
    enterCredentials: "Introduza as suas credenciais para aceder à sua conta",
    createYourAccount: "Crie a sua conta para começar",

    // Account Types
    accountType: "Tipo de Conta",
    selectAccountType: "Selecione o tipo de conta",
    regularUser: "Utilizador Regular (RU)",
    adherentLandowner: "Utilizador Proprietário Aderente (ADLU)",
    partnerOperator: "Operador Parceiro (PO)",
    regularUserDesc: "Conta básica para monitorização e alertas de incêndios florestais",
    adherentLandownerDesc: "Para proprietários de terras participando em programas de prevenção de incêndios",
    partnerOperatorDesc: "Para organizações parceiras em esforços de prevenção de incêndios",
    partnerOrganization: "Organização Parceira",

    // Password validation
    passwordRequirements: "A palavra-passe não cumpre todos os requisitos",
    passwordsDoNotMatch: "As palavras-passe não coincidem",
    passwordValid: "Válido",
    passwordTooShort: "8-32 caracteres de comprimento",
    passwordMissingUppercase: "Pelo menos uma letra maiúscula (A-Z)",
    passwordMissingLowercase: "Pelo menos uma letra minúscula (a-z)",
    passwordMissingDigit: "Pelo menos um dígito (0-9)",
    passwordMissingSpecial: "Pelo menos um carácter especial (;,:?!.)",
    confirmPassword: "Confirmar Palavra-passe",

    // Messages
    loginSuccessful: "Login bem-sucedido! A redirecionar...",
    loginFailed: "Falha no login. Verifique as suas credenciais.",
    registrationSuccessful: "Registo bem-sucedido! Por favor, faça login.",
    registrationFailed: "Falha no registo. Tente novamente.",
    signingIn: "A entrar...",
    creatingAccount: "A criar conta",
    agreeToHelp: "Ao juntar-se, concorda em ajudar a proteger as florestas de Portugal.",

    // Dashboard
    worksheetManagement: "Gestão de Fichas de Trabalho",
    worksheetManagementDesc: "Gerir e visualizar fichas de trabalho de gestão florestal.",
    viewWorksheets: "Ver Fichas",
    mapView: "Vista do Mapa",
    importWorksheet: "Importar Ficha",
    operations: "Operações",
    searchWorksheets: "Pesquisar Fichas",
    refresh: "Atualizar",
    noWorksheetsFound: "Nenhuma ficha encontrada",
    loadingWorksheets: "Carregando fichas...",

    // Operations
    adjudicateWorksheet: "Adjudicar Ficha de Trabalho",
    adjudicateWorksheetDesc: "Atribuir fichas de trabalho a contas parceiras para execução.",
    selectWorksheet: "Selecionar Ficha",
    entityAccount: "Conta da Entidade",
    delegationDate: "Data de Delegação",
    startDate: "Data de Início",
    endDate: "Data de Fim",
    adjudicate: "Adjudicar",
    adjudicationSuccess: "Ficha de trabalho adjudicada com sucesso",

    // Common
    id: "ID",
    actions: "Ações",
    delete: "Eliminar",
    view: "Ver",
    cancel: "Cancelar",
    confirm: "Confirmar",
    success: "Sucesso",
    error: "Erro",
    loading: "Carregando",
    save: "Guardar",
    close: "Fechar",
    edit: "Editar",
    back: "Voltar",

    // Footer
    quickLinks: "Links Rápidos",
    contact: "Contacto",
    allRightsReserved: "Todos os direitos reservados",

    // Home page specific
    redirectingToDashboard: "A redirecionar para o seu painel...",
    loggedOutSuccessfully: "Sessão terminada com sucesso!",
    youAreLoggedInAs: "Tem sessão iniciada como",
    withRole: "com função",

    // Language
    language: "pt",
    selectPartnerOrganization: "Selecionar Organização Parceira",
    searchPartners: "Pesquisar Parceiros",
    noPartnersFound: "Nenhum parceiro encontrado",

    // Partner Panel specific
    partnerPanel: "Painel de Parceiros",
    partnerPanelContent:
        "Este painel permite aos administradores de sistema rever e gerir pedidos de Operadores Parceiros que procuram associar-se a uma Organização Parceira.",
    approvalRequests: "Pedidos de Aprovação",
    operatorUsername: "Nome de Utilizador",
    operatorPartner: "Parceiro",
    noApprovalRequests: "Nenhum pedido de aprovação encontrado.",
    accept: "Aceitar",
    reject: "Rejeitar",

    // New translations for user-dropdown
    adminPanel: "Painel de Administração",
    operatorPanel: "Painel de Operador",
    aiChat: "Chat AI",

    // New translations for profile page
    profileSettings: "Configurações de Perfil",
    manageAccountSettings: "Gerencie as configurações e preferências da sua conta Watch Tower.",
    profileInformation: "Informações do Perfil",
    updateProfileInfo: "Atualize as suas informações pessoais e preferências para a Watch Tower.",
    usernameCannotBeChanged: "Nome de utilizador não pode ser alterado",
    emailCannotBeChanged: "Email não pode ser alterado",
    enterFullName: "Introduza o seu nome completo",
    enterPhoneNumber: "Introduza o seu número de telefone (ex: +351 xxx xxx xxx)",
    address: "Morada",
    enterAddress: "Introduza o seu endereço em Portugal",
    postalCode: "Código Postal",
    enterPostalCode: "Introduza o seu código postal (ex: 1200-001)",
    role: "Função",
    accountStatus: "Estado da Conta",
    updating: "A atualizar",
    updateProfile: "Atualizar Perfil",
    profileUpdateSuccess: "Perfil atualizado com sucesso!",
    failedToUpdateProfile: "Falha ao atualizar perfil",
    profilePicture: "Foto de Perfil",
    uploadProfilePicture: "Carregue e gerencie a sua foto de perfil para a Watch Tower.",
    profilePictureLoaded: "🖼️ Foto de perfil carregada",
    dropImageHere: "Solte a sua imagem aqui!",
    releaseToUpload: "Solte para carregar a sua nova foto de perfil",
    dragAndDropOrClick: "Arraste e solte uma imagem aqui, ou clique para selecionar",
    supportedFormats: "• Formatos suportados: JPG, PNG, GIF, WebP",
    maxSize: "• Tamanho máximo: 5MB",
    recommendedSize: "• Recomendado: 400x400px",
    uploadingYourPicture: "A carregar a sua foto...",
    chooseFile: "Escolher Ficheiro",
    deleting: "A eliminar",
    deletePicture: "Eliminar Foto",
    profilePictureUploadSuccess: "Foto de perfil carregada com sucesso!",
    failedToUploadPicture: "Falha ao carregar foto de perfil",
    profilePictureDeleteSuccess: "Foto de perfil eliminada com sucesso!",
    failedToDeletePicture: "Falha ao eliminar foto de perfil",
    security: "Segurança",
    changePassword: "Alterar Palavra-passe",
    updatePasswordSecurity: "Atualize a sua palavra-passe para manter a sua conta Watch Tower segura.",
    currentPassword: "Palavra-passe Atual",
    enterCurrentPassword: "Introduza a sua palavra-passe atual",
    newPassword: "Nova Palavra-passe",
    enterNewPassword: "Introduza a sua nova palavra-passe",
    confirmNewPassword: "Confirmar Nova Palavra-passe",
    confirmYourNewPassword: "Confirme a sua nova palavra-passe",
    passwordMeetsRequirements: "✓ A palavra-passe cumpre todos os requisitos",
    passwordDoesNotMeetRequirements: "A palavra-passe não cumpre todos os requisitos.",
    passwordAndConfirmationDoNotMatch: "A nova palavra-passe e a confirmação não coincidem.",
    changing: "A alterar",
    passwordChangeSuccess: "Palavra-passe alterada com sucesso!",
    failedToChangePassword: "Falha ao alterar palavra-passe",
    deleteAccount: "Eliminar Conta",
    deleteAccountDesc:
        "Elimine permanentemente a sua conta Watch Tower e todos os dados associados. Esta ação é irreversível.",
    deleteAccountWarning:
        "A eliminação da sua conta é uma ação permanente e não pode ser desfeita. Todos os seus dados serão permanentemente removidos.",
    deleteAccountConfirm: "Compreendo as implicações e quero eliminar a minha conta.",
    accountDeletionRequested: "Pedido de eliminação de conta submetido",
    accountDeletionSuccess:
        "O seu pedido de eliminação de conta foi submetido. Será desconectado em breve.",
    failedToDeleteAccount: "Falha ao solicitar eliminação de conta",
    loadingProfile: "A carregar perfil...",

    // New translations for AI Chat page
    backToHome: "Voltar ao Início",
    aiChatTitle: "Chat AI",
    chatError: "Erro no chat",
    failedToGetResponse: "Falha ao obter resposta",
    you: "Você",
    aiAssistant: "Assistente AI",
    typeYourMessage: "Escreva a sua mensagem…",
    send: "Enviar",
    pleaseSelectImageFile: "Por favor, selecione um ficheiro de imagem.",
    imageMustBeSmaller: "A imagem deve ter menos de 5MB.",
    pleaseDropImageFile: "Por favor, solte um ficheiro de imagem.",
  },
}

export function getTranslation(language: Language, key: keyof Translations): string {
  return translations[language][key] || translations.en[key]
}