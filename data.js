// Everything the portfolio shows. Edit this file and the site updates.
//
// Text can use:
//   {neovim}          the Neovim badge (home bio)
//   [label](#file)    a link that opens a project, e.g. [QCMS](#qcms.ts)
//   `code`            a small code chip (project features)
//   (a, b, c)         a code tuple chip (project features)

window.DATA = {

  site: {
    domain: 'amroalqashat.dev',                       // top-right of the tab bar, and the status-line path
    title: 'Amro Alqashat — Software Engineer',       // browser tab
    description: 'Amro Alqashat, software engineer in Amman, Jordan.',  // search engines
    timezone: 'Asia/Amman',                           // the clock in the status line
  },

  // the blurred code behind the page (real code from QCMS: the terms controller, guarded by @Permission)
  background: {
    code: `@Controller('terms')
export class TermsController {
  constructor(
    private readonly termsService: TermsService,
    private readonly authorizationSerivce: AuthorizationService,
  ) {}

  @Get()
  @Permission({ permission_resource: 'terms', permission_action: 'read' })
  async showTermList(
    @Query() filterDto: FilteredTermsDto,
    @CurrentUser() user: { id: string },
    @ActorEndpointPermissionScope() scope: ScopeType,
    @Req() request: Request,
    @Res() response: Response,
  ) {
    this.termsService.assertCenterWideScope(scope);
    const terms = await this.termsService.getTerms(filterDto);

    const data = {
      terms: terms.map(termView),
      filters: filterDto,
      title: 'الفصول والحلقات',
      activeNav: 'terms',
      sectionTitle: 'الفصول والحلقات',
      permissions: {
        canCreateTerm: await this.authorizationSerivce.hasPermission(
          user.id,
          'terms',
          'create',
          ScopeType.CENTER_WIDE,
        ),
      },
    };
    const restoringHistory =
      request.get('HX-History-Restore-Request') === 'true';
    const resultsOnly =
      request.get('HX-Request') === 'true' &&
      request.get('HX-Target') === 'terms-results' &&
      !restoringHistory;
    return response.render(
      resultsOnly ? 'partials/terms/term-results' : 'terms/terms-list',
      {
        ...data,
        layout: resultsOnly
          ? false
          : restoringHistory
            ? 'main'
            : request.get('HX-Request') === 'true'
              ? false
              : 'main',
      },
    );
  }

  @Get('create')
  @Permission({ permission_resource: 'terms', permission_action: 'create' })
  @Render('terms/create-term')
  async showCreateTermDialog(@ActorEndpointPermissionScope() scope: ScopeType) {
    this.termsService.assertCenterWideScope(scope);
    const newTermId = await this.termsService.getNextTermId();

    return {
      termId: newTermId,
      type: 'STANDARD',
      activeNav: 'terms',
      sectionTitle: 'إنشاء فصل',
    };
  }

  @Get(':id')
  @Permission({ permission_resource: 'terms', permission_action: 'read' })
  @Render('terms/term-detail')
  async showTerm(
    @Param(
      'id',
      new ParseUUIDPipe({
        exceptionFactory: () => new NotFoundException('الفصل غير موجود'),
      }),
    )
    id: string,
    @CurrentUser() actor: { id: string },
    @ActorEndpointPermissionScope() scope: ScopeType,
  ) {
    const [canViewHalaqas, canCreateHalaqa] = await Promise.all([
      this.authorizationSerivce.hasPermission(
        actor.id,
        'halaqas',
        'read',
        ScopeType.CENTER_WIDE,
      ),
      this.authorizationSerivce.hasPermission(
        actor.id,
        'halaqas',
        'create',
        ScopeType.CENTER_WIDE,
      ),
    ]);
    const term = await this.termsService.getTerm(id, scope, canViewHalaqas);
    return {
      term: termView(term),
      title: \`الفصل \${term.termId}\`,
      permissions: { canViewHalaqas, canCreateHalaqa },
      activeNav: 'terms',
      sectionTitle: \`الفصل \${term.termId}\`,
    };
  }

  @Post('create')
  @Permission({ permission_resource: 'terms', permission_action: 'create' })
`,
  },

  // tab names and window titles: name + ext (ext is hidden on phones in the tab bar)
  sections: {
    home: { name: 'home', ext: '.md', lines: 12 },   // lines: the line numbers beside home.md
    education: { name: 'education', ext: '.ts' },
    experience: { name: 'experience', ext: '.ts' },
    projects: { name: 'projects', ext: '.ts' },
    contact: { name: 'contact', ext: '' },
  },

  // the ":" command line. run: link:<profile.links key or url> · goto:<section id> · copy:email · say:<message>
  // (":e <project file>" is added automatically for every project)
  commands: [
    { name: 'cv', desc: 'open my CV', run: 'link:cv' },
    { name: 'github', desc: 'open my GitHub', run: 'link:github' },
    { name: 'linkedin', desc: 'open my LinkedIn', run: 'link:linkedin' },
    { name: 'email', desc: 'copy my email', run: 'copy:email' },
    { name: 'home', desc: 'go to home.md', run: 'goto:home' },
    { name: 'education', desc: 'go to education', run: 'goto:education' },
    { name: 'experience', desc: 'go to experience', run: 'goto:experience' },
    { name: 'projects', desc: 'go to projects', run: 'goto:projects' },
    { name: 'contact', desc: 'go to contact', run: 'goto:contact' },
  ],

  // every fixed label on the page
  ui: {
    cmd: {
      title: 'Cmdline',
      button: ':',
      mode: 'COMMAND',
      noMatch: 'no matching command',
      unknown: 'E492: Not an editor command: ',
      openProject: 'open',
    },
    buttons: { cv: ':cv', github: ':github', linkedin: ':linkedin', email: ':email' },
    education: { gpa: 'GPA', timeline: 'undotree', languages: 'languages' },
    experience: { harpoon: '⚓ harpoon' },
    projects: {
      window: 'Telescope · projects',
      prompt: 'projects',
      hint: '↑/↓ or click to preview',
      wip: 'in progress',
      done: 'finished',
      prod: 'production',
      prodTag: 'prod',
      prodHint: 'Built to be used for real',
      personal: 'personal project',
      personalHint: 'Built to learn and practice',
      lazy: 'lazy.nvim',
      features: 'core features',
      loaded: 'Loaded',
      enlarge: 'click to enlarge',
      viewCode: ':view code',
    },
    viewer: {
      prev: 'h ←', next: 'l →', close: ':q',
      prevHint: 'previous · h or ←', nextHint: 'next · l or →', closeHint: 'close · q or Esc',
    },
    contact: {
      command: 'email',
      yank: 'yank',
      yanked: 'yanked',
      tip: 'copy email',
      copied: '✓ copied',
      failed: 'copy failed',
    },
    status: {
      mode: 'NORMAL',
      branch: 'main',
      hint: 'j/k scroll · 1–4 buffers · gg/G · : cmd',
      clockLabel: 'amman',
      top: 'Top',
      bottom: 'Bot',
    },
  },

  profile: {
    name: 'Amro Alqashat',
    role: 'software engineer',
    location: 'amman, jordan',
    bio: 'Final-year computer science student in Amman, mostly building backends with NestJS. At CarGenie I built a geospatial API with Tile38. For QCMS, a Quran center management system, I made a server-rendered app where roles and permissions live in the database, so they can change without a deploy. I\'ve also built a research chatbot that runs on a local model. At home I run Arch Linux and write code in {neovim} (this whole site is themed after it).',
    links: {
      cv: 'cv.pdf',
      github: 'https://github.com/AmroAlqashat',
      linkedin: 'https://www.linkedin.com/in/amro-alqashat/',
    },
  },

  education: {
    dates: 'Oct 2023 → Jul 2027',
    note: 'expected graduation',
    degree: 'B.S. in Computer Science',
    school: 'Applied Science University, Amman',
    gpa: '87.7/100',
    gpaNote: '(3.5/4.0)',
    timelineLabel: 'four years, newest first',
    // newest first; current: true marks the year you're in
    years: [
      { label: 'year 4', when: '2026–27', current: true, lines: [
        'Graduation project: [QCMS](#qcms.ts).',
        'Finished Slotly and still building the RAG research assistant.',
      ] },
      { label: 'year 3', when: '2025–26', lines: ['Finished the CarGenie internship and started QCMS.'] },
      { label: 'year 2', when: '2024–25', lines: ['First full-stack apps: the weather app and a blog API. Started at CarGenie in April.'] },
      { label: 'year 1', when: '2023–24', lines: ['Started the B.S. in Computer Science and took my first full-stack course, where I learned how a backend works, how to build APIs and how to use a database.'] },
    ],
    languages: [
      { name: 'Arabic', level: 'native' },
      { name: 'English', level: 'intermediate' },
    ],
  },

  // one entry per job, newest first
  experience: [
    {
      dates: 'Apr 2025 → Oct 2025',
      length: '6 months',
      title: 'Software Engineer Intern',
      company: 'CarGenie',
      slug: 'cargenie',
      label: 'what I worked on',
      items: [
        ['geospatial-api', 'When a user drops a pin on the map, my NestJS service uses Tile38 to work out which district, zone and street it lands in and which streets are closest, in real time.'],
        ['ai-predictions', 'Spent a short time on the AI side, cleaning and preparing the data behind a predictive analytics model and writing its first Python code.'],
        ['backend-fixes', 'Tracked down and fixed bugs in the backend so the API stayed reliable.'],
      ],
      tech: ['NestJS', 'TypeScript', 'Tile38', 'REST API', 'Python', 'Machine learning'],
    },
  ],

  // status: 'wip' (in progress) or 'done'; prod: true for production projects
  projects: [
    { file: 'qcms.ts', prod: true, status: 'wip', shots: [{ src: 'images/qcms/permissions.webp', alt: 'QCMS role editor: each action on a resource is ticked and given a scope, here assigned classes' }, { src: 'images/qcms/form-builder.webp', alt: 'QCMS form builder: drag-and-drop field palette next to an activity registration form' }, { src: 'images/qcms/activities.webp', alt: 'QCMS activities list with scope, halaqa, date and participant count' }], title: 'QCMS · Quran Center Management System', year: '2026', role: 'Team of 3', text: 'An Arabic-first, server-side rendered (SSR) web app built with Handlebars and HTMX. It replaces the paper registers of a Quran memorization center: students and guardians, terms, halaqas (classes), activities and attendance, all in one place. There are no fixed roles: every permission is given on its own and limited to where it applies, so a teacher can manage their own halaqas without seeing anyone else\'s.', highlights: [['Dynamic permissions', 'Every permission is a (resource, action, scope), like (halaqas, read, assigned classes). They live in the database, not the code, so roles and access change without a redeploy. All 73 protected routes declare the (resource, action) they need and are checked before they run.'], ['Dynamic forms', 'Admins build their own registration forms in a drag-and-drop builder. Answers are validated again on the server.'], ['Session & session versioning', 'Logins are server-side sessions stored in PostgreSQL. At sign-in the session copies the account\'s version number (`v0` → `v1` → `v2`…), and every signed-in request compares the two: `same → used`, `different → destroyed`. A password or email change, a reset, or deactivating or deleting the account raises it, signing out every other device.'], ['Full audit trail', '29 kinds of events, from a staff invite to a role change or an archived term, are recorded with who did it, what it affected and whether it worked.'], ['Secure accounts', 'Staff join by invitation and confirm with email codes that are hashed, compared in constant time and locked after 5 tries.']], stack: ['NestJS', 'Handlebars', 'HTMX', 'Form.io', 'PostgreSQL', 'Prisma'], code: 'https://github.com/AmroAlqashat/qcms' },
    { file: 'slotly.ts', prod: false, status: 'done', shots: [{ src: 'images/slotly/browse.png', alt: 'Slotly browse page: businesses in a grid with category, address, search and category filter' }, { src: 'images/slotly/booking.png', alt: 'Slotly booking page: pick a service, a date and a free time slot, next to the opening hours' }, { src: 'images/slotly/services.png', alt: 'Slotly business dashboard: editing a service\'s name, duration and price' }], title: 'Slotly · appointment booking', year: '2026', role: 'Solo', text: 'A full-stack booking app: a NestJS and Prisma REST API with a Next.js client. Businesses list their services with a duration and price and set their weekly hours; customers search businesses, pick a free slot and book it, and the business confirms and completes it.', highlights: [['No double booking', 'Free slots come from the business\'s hours minus its pending and confirmed bookings, in Amman time. Booking checks the slot again inside a `Serializable` transaction, so two customers clicking the same time at once can\'t both get it.'], ['JWT in httpOnly cookies', 'A short-lived JWT access token and a refresh token, both in `httpOnly` cookies that page scripts can\'t read. The refresh cookie is only sent to `/auth` routes.'], ['Refresh-token rotation', 'The refresh token is a random 32-byte value stored only as a `SHA-256` hash. Every refresh issues a new pair and replaces the hash, so an old token stops working, and logout erases it.']], stack: ['NestJS', 'Next.js', 'Prisma', 'PostgreSQL'], code: 'https://github.com/AmroAlqashat/Appointment-system' },
    { file: 'rag-research.py', prod: true, status: 'wip', shots: [], title: 'RAG research', year: '2026', role: 'Team of 3', text: 'A research assistant that runs a local model and calls a tool to search Scopus, then answers from the papers it finds.', highlights: [['Runs locally', 'Qwen3.5 9B in LM Studio. No paid API.'], ['Scopus as a tool', 'The model calls an MCP tool to search Scopus instead of answering from memory.'], ['Abstract fallback', 'When Scopus won\'t give an abstract, or a paper has no DOI, it finds the paper on OpenAlex by DOI or title.'], ['Tested without tools', 'Same model, same question: with tools, 3 of 3 cited papers were real and 6 of 6 numbers matched the abstracts. Without tools, 0 of 3 papers existed.']], stack: ['Python', 'Qwen3.5 9B', 'LM Studio', 'MCP', 'Scopus API'] },
    { file: 'weather.js', prod: false, status: 'done', shots: [], title: 'Weather web app', year: '2024', role: 'Solo', text: 'Search any city for its current temperature, humidity and conditions.', highlights: [['Two ways to log in', 'Email and password hashed with bcrypt, or Google sign-in, using Passport and sessions.'], ['Favorite cities', 'Each user\'s favorite cities are saved in PostgreSQL.'], ['Live weather', 'Current conditions come from the OpenWeatherMap API.']], stack: ['Express', 'EJS', 'PostgreSQL', 'Passport'], code: 'https://github.com/AmroAlqashat/Weather-Web-App' },
  ],

  contact: {
    line: 'Want to work together? My inbox is open.',
    email: 'amroalqashat05@gmail.com',
  },
};
