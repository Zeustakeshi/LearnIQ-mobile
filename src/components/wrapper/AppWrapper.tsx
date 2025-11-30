import { cn } from '@/lib/cn';
import React, { ReactNode } from 'react';
import { Dimensions, View } from 'react-native';

type Props = {
  children?: ReactNode;
  className?: string;
};
const { width } = Dimensions.get('window');
const AppWrapper = ({ children, className }: Props) => {
  return <View className={cn('flex-1 bg-white px-5 py-4', className)}>{children}</View>;
};

export default AppWrapper;
