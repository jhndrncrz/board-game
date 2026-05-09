import { Button, ButtonProps } from '@mantine/core';
import { motion } from 'framer-motion';
import React from 'react';

interface AnimatedButtonProps extends ButtonProps {
  children: React.ReactNode;
  id?: string;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
}

export const AnimatedButton = ({ children, ...props }: AnimatedButtonProps) => {
  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      style={{ 
        display: props.fullWidth ? 'block' : 'inline-block', 
        width: props.fullWidth ? '100%' : 'auto' 
      }}
    >
      <Button {...props}>
        {children}
      </Button>
    </motion.div>
  );
};
