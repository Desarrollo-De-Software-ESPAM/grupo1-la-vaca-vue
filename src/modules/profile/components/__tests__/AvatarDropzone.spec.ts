import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import AvatarDropzone from '../AvatarDropzone.vue'

describe('AvatarDropzone', () => {
  const showModalMock = vi.fn(function (this: HTMLDialogElement) {
    this.setAttribute('open', '')
  })
  const closeMock = vi.fn(function (this: HTMLDialogElement) {
    this.removeAttribute('open')
    this.dispatchEvent(new Event('close'))
  })

  beforeEach(() => {
    showModalMock.mockClear()
    closeMock.mockClear()
    Object.defineProperty(HTMLDialogElement.prototype, 'showModal', {
      configurable: true,
      writable: true,
      value: showModalMock,
    })
    Object.defineProperty(HTMLDialogElement.prototype, 'close', {
      configurable: true,
      writable: true,
      value: closeMock,
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('renders fallback initial without image and shows upload label', () => {
    const wrapper = mount(AvatarDropzone, {
      props: { fallbackInitial: 'A' },
    })

    const trigger = wrapper.get('.avatar-dropzone__trigger')
    expect(trigger.text()).toContain('A')
    expect(trigger.attributes('aria-label')).toBe('Subir foto de perfil')
    expect(wrapper.find('.avatar-dropzone__hint').exists()).toBe(false)
    expect(wrapper.find('.avatar-dropzone__overlay').text()).toBe('')
  })

  it('renders image preview and shows edit label when photoUrl is provided', () => {
    const wrapper = mount(AvatarDropzone, {
      props: { fallbackInitial: 'A', photoUrl: '/uploads/avatars/a.webp' },
    })

    const trigger = wrapper.get('.avatar-dropzone__trigger')
    expect(wrapper.find('img').attributes('src')).toMatch(/\/uploads\/avatars\/a\.webp$/)
    expect(trigger.attributes('aria-label')).toBe('Editar foto de perfil')
  })

  it('opens modal on trigger click and closes on close button click', async () => {
    const wrapper = mount(AvatarDropzone, {
      props: { fallbackInitial: 'A' },
    })

    const dialog = wrapper.get('dialog').element as HTMLDialogElement
    await wrapper.get('.avatar-dropzone__trigger').trigger('click')
    expect(showModalMock).toHaveBeenCalledTimes(1)
    expect(dialog.hasAttribute('open')).toBe(true)

    const input = wrapper.get('input[type="file"]').element as HTMLInputElement
    const clickSpy = vi.spyOn(input, 'click').mockImplementation(() => {})
    await wrapper.get('.avatar-dropzone__area').trigger('click')
    expect(clickSpy).toHaveBeenCalledTimes(1)

    await wrapper.get('.avatar-dropzone__close').trigger('click')
    expect(closeMock).toHaveBeenCalledTimes(1)
    expect(dialog.hasAttribute('open')).toBe(false)
  })

  it('validates file type and size and emits valid dropped files closing modal', async () => {
    const wrapper = mount(AvatarDropzone, {
      props: { fallbackInitial: 'A' },
    })

    await wrapper.get('.avatar-dropzone__trigger').trigger('click')
    const area = wrapper.get('.avatar-dropzone__area')

    await area.trigger('drop', { dataTransfer: { files: [] } })
    expect(wrapper.emitted('select')).toBeUndefined()

    const badFile = new File(['gif'], 'bad.gif', { type: 'image/gif' })
    await area.trigger('drop', { dataTransfer: { files: [badFile] } })
    expect(wrapper.text()).toContain('Formato no permitido')
    expect(wrapper.emitted('select')).toBeUndefined()
    expect(closeMock).not.toHaveBeenCalled()

    const hugeFile = new File([new Uint8Array(5 * 1024 * 1024 + 1)], 'big.png', {
      type: 'image/png',
    })
    await area.trigger('drop', { dataTransfer: { files: [hugeFile] } })
    expect(wrapper.text()).toContain('5 MB')
    expect(closeMock).not.toHaveBeenCalled()

    const validFile = new File(['png'], 'ok.webp', { type: 'image/webp' })
    await area.trigger('dragover')
    expect(area.classes()).toContain('avatar-dropzone__area--dragging')
    await area.trigger('dragleave')
    expect(area.classes()).not.toContain('avatar-dropzone__area--dragging')
    await area.trigger('drop', { dataTransfer: { files: [validFile] } })
    expect(wrapper.emitted('select')?.[0]).toEqual([validFile])
    expect(closeMock).toHaveBeenCalledTimes(1)
  })

  it('supports file selection via hidden input and disables trigger while uploading', async () => {
    const wrapper = mount(AvatarDropzone, {
      props: { fallbackInitial: 'A', uploading: true },
    })

    const trigger = wrapper.get('.avatar-dropzone__trigger')
    expect(trigger.attributes('disabled')).toBeDefined()
    expect(wrapper.find('.avatar-dropzone__spinner').exists()).toBe(true)

    await wrapper.setProps({ uploading: false })
    await trigger.trigger('click')

    const input = wrapper.get('input[type="file"]')
    const validFile = new File(['jpg'], 'photo.jpg', { type: 'image/jpeg' })
    Object.defineProperty(input.element, 'files', {
      configurable: true,
      value: [validFile],
    })
    await input.trigger('change')
    expect(wrapper.emitted('select')?.[0]).toEqual([validFile])
    expect(closeMock).toHaveBeenCalledTimes(1)
  })

  it('dismisses modal only when pressing and releasing outside dialog bounds (closedby fallback)', async () => {
    const wrapper = mount(AvatarDropzone, {
      props: { fallbackInitial: 'A' },
    })

    const dialog = wrapper.get('dialog')
    vi.spyOn(dialog.element, 'getBoundingClientRect').mockReturnValue({
      left: 100,
      right: 500,
      top: 100,
      bottom: 400,
      width: 400,
      height: 300,
      x: 100,
      y: 100,
      toJSON: () => ({}),
    })

    await wrapper.get('.avatar-dropzone__trigger').trigger('click')

    // Click inside dialog bounds should not dismiss
    await dialog.trigger('pointerdown', { clientX: 250, clientY: 250 })
    await dialog.trigger('pointerup', { clientX: 250, clientY: 250 })
    expect(closeMock).not.toHaveBeenCalled()

    // Click outside dialog bounds should dismiss
    await dialog.trigger('pointerdown', { clientX: 50, clientY: 50 })
    await dialog.trigger('pointerup', { clientX: 50, clientY: 50 })
    expect(closeMock).toHaveBeenCalledTimes(1)
  })
})
