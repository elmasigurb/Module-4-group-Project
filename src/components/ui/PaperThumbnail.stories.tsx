import type { Meta, StoryObj } from '@storybook/react-vite';
import { receipts } from '../../data/mockData';
import PaperThumbnail from './PaperThumbnail';

const meta = {
  component: PaperThumbnail,
  tags: ['autodocs'],
} satisfies Meta<typeof PaperThumbnail>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** With a real receipt image from Cloudinary (resized to the thumbnail size by Cloudinary). */
export const WithImage: Story = {
  args: { src: 'https://res.cloudinary.com/demo/image/upload/sample.jpg' },
};

/** Next to an action, as on the "Yfirfara og vista" screen. */
export const InThumbRow: Story = {
  render: () => (
    <div className="thumb-row">
      <PaperThumbnail />
      <span>
        {receipts[0].product} · {receipts[0].store}
      </span>
    </div>
  ),
};
