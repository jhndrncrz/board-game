import { notifications } from '@mantine/notifications';
import { IconCheck, IconX, IconInfoCircle } from '@tabler/icons-react';
import React from 'react';

/** [SRS-UI-NOTIF-001] Centralized toast notification handler */
export const showToast = {
  success: (title: string, message?: string) => {
    notifications.show({
      title,
      message,
      color: 'green',
      icon: <IconCheck size={16} />,
      autoClose: 3000,
    });
  },
  error: (title: string, message?: string) => {
    notifications.show({
      title,
      message,
      color: 'red',
      icon: <IconX size={16} />,
      autoClose: 5000,
    });
  },
  info: (title: string, message?: string) => {
    notifications.show({
      title,
      message,
      color: 'blue',
      icon: <IconInfoCircle size={16} />,
      autoClose: 4000,
    });
  },
};

import { APP_MESSAGES } from '../constants/messages';

export const notify = {
  // Errors
  usernameRequired: () => showToast.error(APP_MESSAGES.ERRORS.USERNAME_REQUIRED.title, APP_MESSAGES.ERRORS.USERNAME_REQUIRED.message),
  roomCodeRequired: () => showToast.error(APP_MESSAGES.ERRORS.ROOM_CODE_REQUIRED.title, APP_MESSAGES.ERRORS.ROOM_CODE_REQUIRED.message),
  invalidRoomCode: (msg?: string) => showToast.error(APP_MESSAGES.ERRORS.INVALID_ROOM_CODE.title, msg),
  invalidPassword: (msg?: string) => showToast.error(APP_MESSAGES.ERRORS.INVALID_PASSWORD.title, msg),
  invalidRoomName: (msg?: string) => showToast.error(APP_MESSAGES.ERRORS.INVALID_ROOM_NAME.title, msg),
  invalidMessage: (msg?: string) => showToast.error(APP_MESSAGES.ERRORS.INVALID_MESSAGE.title, msg),
  serverIssue: (msg?: string) => showToast.error(APP_MESSAGES.ERRORS.SERVER_REJECTED.title, msg),
  serverUnreachable: () => showToast.error(APP_MESSAGES.ERRORS.SERVER_UNREACHABLE.title, APP_MESSAGES.ERRORS.SERVER_UNREACHABLE.message),

  // Info
  connecting: () => showToast.info(APP_MESSAGES.INFO.CONNECTING.title, APP_MESSAGES.INFO.CONNECTING.message),
  creatingLobby: () => showToast.info(APP_MESSAGES.INFO.CREATING_LOBBY.title, APP_MESSAGES.INFO.CREATING_LOBBY.message),
  joiningRoom: (roomId: string) => showToast.info(APP_MESSAGES.INFO.JOINING_ROOM.title, `Entering room: ${roomId}`),
  removedFromLobby: (msg?: string) => showToast.info(APP_MESSAGES.INFO.REMOVED.title, msg || APP_MESSAGES.INFO.REMOVED.message),
  actionBlocked: (msg?: string) => showToast.info(APP_MESSAGES.INFO.ACTION_BLOCKED.title, msg),
};
