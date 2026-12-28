import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import AvatarDropzone from '../AvatarDropzone.vue'

describe('AvatarDropzone', () => {
  it('renders fallback initial or image preview', () => {
    const withInitial = mount(AvatarDropzone, {
      props: { fallbackInitial: 'A' },
    })
    expect(withInitial.text()).toContain('A')

    const withImage = mount(AvatarDropzone, {
      props: { fallbackInitial: 'A', photoUrl: '/uploads/avatars/a.webp' },
    })
    expect(withImage.find('img').attributes('src')).toMatch(/\/uploads\/avatars\/a\.webp$/)
  })

  it('validates file type and size and emits valid dropped files', async () => {
    const wrapper = mount(AvatarDropzone, {
      props: { fallbackInitial: 'A' },
    })

    const area = wrapper.get('.avatar-dropzone__area')

    const badFile = new File(['gif'], 'bad.gif', { type: 'image/gif' })
    await area.trigger('drop', { dataTransfer: { files: [badFile] } })
    expect(wrapper.text()).toContain('Formato no permitido')
    expect(wrapper.emitted('select')).toBeUndefined()

    const hugeFile = new File([new Uint8Array(5 * 1024 * 1024 + 1)], 'big.png', {
      type: 'image/png',
    })
    await area.trigger('drop', { dataTransfer: { files: [hugeFile] } })
    expect(wrapper.text()).toContain('5 MB')

    const validFile = new File(['png'], 'ok.webp', { type: 'image/webp' })
    await area.trigger('dragover')
    expect(area.classes()).toContain('avatar-dropzone__area--dragging')
    await area.trigger('drop', { dataTransfer: { files: [validFile] } })
    expect(wrapper.emitted('select')?.[0]).toEqual([validFile])
  })
})
