const FEATURE_FLAGS = {
  snow: true,
  campaignBanner: true,
}

const toggle = document.querySelector('.menu')
const links = document.querySelector('.links')
if (toggle && links) {
  toggle.addEventListener('click', () => {
    const open = links.classList.toggle('open')
    toggle.setAttribute('aria-expanded', String(open))
  })
}
document
  .querySelectorAll('[data-year]')
  .forEach(el => (el.textContent = new Date().getFullYear()))
const campaignBanner = document.querySelector('[data-campaign-banner]')
if (campaignBanner && !FEATURE_FLAGS.campaignBanner) campaignBanner.hidden = true
const snowfallCanvas = document.querySelector('[data-snowfall]')
if (FEATURE_FLAGS.snow && snowfallCanvas && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const snowContext = snowfallCanvas.getContext('2d')
  if (snowContext) {
    let snowWidth = 0
    let snowHeight = 0
    let animationFrame = 0
    let snowflakes = []

    const resizeSnowfall = () => {
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2)
      snowWidth = window.innerWidth
      snowHeight = window.innerHeight
      snowfallCanvas.width = Math.round(snowWidth * pixelRatio)
      snowfallCanvas.height = Math.round(snowHeight * pixelRatio)
      snowContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0)
      const flakeCount = Math.min(64, Math.max(24, Math.round(snowWidth / 18)))
      snowflakes = Array.from({ length: flakeCount }, () => ({
        x: Math.random() * snowWidth,
        y: Math.random() * snowHeight,
        radius: 1.5 + Math.random() * 2.5,
        speed: 0.5 + Math.random() * 1.1,
        drift: (Math.random() - 0.5) * 0.5,
        opacity: 0.45 + Math.random() * 0.45,
      }))
    }

    const drawSnowfall = () => {
      if (document.hidden) return
      snowContext.clearRect(0, 0, snowWidth, snowHeight)
      snowflakes.forEach(flake => {
        flake.y += flake.speed
        flake.x += flake.drift
        if (flake.y > snowHeight + flake.radius) {
          flake.y = -flake.radius
          flake.x = Math.random() * snowWidth
        }
        if (flake.x < -flake.radius) flake.x = snowWidth + flake.radius
        if (flake.x > snowWidth + flake.radius) flake.x = -flake.radius
        snowContext.beginPath()
        snowContext.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2)
        snowContext.fillStyle = `rgba(255, 255, 255, ${flake.opacity})`
        snowContext.shadowColor = 'rgba(41, 35, 49, 0.35)'
        snowContext.shadowBlur = 3
        snowContext.fill()
      })
      animationFrame = window.requestAnimationFrame(drawSnowfall)
    }

    const updateSnowfallVisibility = () => {
      if (document.hidden) {
        window.cancelAnimationFrame(animationFrame)
        animationFrame = 0
      } else if (!animationFrame) {
        animationFrame = window.requestAnimationFrame(drawSnowfall)
      }
    }

    resizeSnowfall()
    animationFrame = window.requestAnimationFrame(drawSnowfall)
    window.addEventListener('resize', resizeSnowfall)
    document.addEventListener('visibilitychange', updateSnowfallVisibility)
  }
}
const form = document.querySelector('[data-contact-form]')
if (form) {
  form.addEventListener('submit', e => {
    e.preventDefault()
    const data = new FormData(form)
    const subject = encodeURIComponent(
      'Website enquiry – The Precious Foundation'
    )
    const body = encodeURIComponent(
      `Name: ${data.get('name')}\nEmail: ${data.get(
        'email'
      )}\nEnquiry: ${data.get('message')}`
    )
    window.location.href = `mailto:info@preciousfoundation.org.uk?subject=${subject}&body=${body}`
  })
}
const galleryDialog = document.querySelector('[data-gallery-dialog]')
const galleryFullImage = document.querySelector('[data-gallery-full-image]')
const galleryGrid = document.querySelector('.gallery-grid')
const galleryPagination = document.querySelector('[data-gallery-pagination]')
if (galleryGrid && galleryPagination) {
  const galleryItems = Array.from(galleryGrid.querySelectorAll('.gallery-item'))
  const pageList = galleryPagination.querySelector('[data-gallery-page-list]')
  const pageStatus = galleryPagination.querySelector('[data-gallery-page-status]')
  const previousButton = galleryPagination.querySelector('[data-gallery-prev]')
  const nextButton = galleryPagination.querySelector('[data-gallery-next]')
  const mobileViewport = window.matchMedia('(max-width: 560px)')
  const tabletViewport = window.matchMedia('(max-width: 850px)')
  const getPageSize = () => mobileViewport.matches ? 4 : tabletViewport.matches ? 6 : 12
  let pageSize = getPageSize()
  let pageCount = Math.ceil(galleryItems.length / pageSize)
  let currentPage = 0

  const showPage = pageIndex => {
    currentPage = Math.max(0, Math.min(pageIndex, pageCount - 1))
    galleryItems.forEach((item, index) => {
      item.hidden = index < currentPage * pageSize || index >= (currentPage + 1) * pageSize
    })
    pageList.querySelectorAll('button').forEach((button, index) => {
      if (index === currentPage) button.setAttribute('aria-current', 'page')
      else button.removeAttribute('aria-current')
    })
    previousButton.disabled = currentPage === 0
    nextButton.disabled = currentPage === pageCount - 1
    pageStatus.textContent = `Page ${currentPage + 1} of ${pageCount}`
  }

  const renderPageButtons = () => {
    pageList.replaceChildren()
    for (let pageIndex = 0; pageIndex < pageCount; pageIndex += 1) {
      const pageButton = document.createElement('button')
      pageButton.className = 'gallery-page-number'
      pageButton.type = 'button'
      pageButton.textContent = String(pageIndex + 1)
      pageButton.setAttribute('aria-label', `Go to gallery page ${pageIndex + 1}`)
      pageButton.addEventListener('click', () => showPage(pageIndex))
      pageList.append(pageButton)
    }
  }

  const updatePageSize = () => {
    const firstVisibleIndex = currentPage * pageSize
    pageSize = getPageSize()
    pageCount = Math.ceil(galleryItems.length / pageSize)
    currentPage = Math.floor(firstVisibleIndex / pageSize)
    renderPageButtons()
    showPage(currentPage)
  }

  mobileViewport.addEventListener('change', updatePageSize)
  tabletViewport.addEventListener('change', updatePageSize)

  previousButton.addEventListener('click', () => showPage(currentPage - 1))
  nextButton.addEventListener('click', () => showPage(currentPage + 1))
  renderPageButtons()
  showPage(0)
  galleryPagination.hidden = false
}

if (galleryDialog && galleryFullImage) {
  document.querySelectorAll('[data-gallery-image]').forEach(button =>
    button.addEventListener('click', () => {
      const image = button.querySelector('img')
      galleryFullImage.src = image.src
      galleryFullImage.alt = image.alt
      galleryDialog.showModal()
    })
  )
  galleryDialog
    .querySelector('[data-gallery-close]')
    .addEventListener('click', () => galleryDialog.close())
  galleryDialog.addEventListener('click', event => {
    if (event.target === galleryDialog) galleryDialog.close()
  })
}
