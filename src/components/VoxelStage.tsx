'use client';

import dynamic from 'next/dynamic';

const VoxelBuilding = dynamic(() => import('./VoxelBuilding'), { ssr: false });

export default function VoxelStage({ label }: { label: string }) {
  return (
    <div className="absolute inset-0 sm:left-[24%]" role="img" aria-label={label}>
      <VoxelBuilding />
    </div>
  );
}
