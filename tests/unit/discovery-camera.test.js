/**
 * Development work by David Lane
 */
import { jest } from '@jest/globals';
import vm from 'vm';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const cameraHelperPath = path.resolve(__dirname, '../../public/shared/discovery-camera.js');
const cameraHelperCode = fs.readFileSync(cameraHelperPath, 'utf8');

function loadDiscoveryCamera(navigatorMock) {
  const sandbox = {
    window: null,
    globalThis: null,
    navigator: navigatorMock,
    Promise,
    Error,
    Object,
    String,
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  vm.runInNewContext(cameraHelperCode, sandbox);
  return sandbox;
}

describe('discovery-camera.js', () => {
  test('calls getUserMedia synchronously without pre-querying permissions', async () => {
    const fakeStream = { id: 'stream-1' };
    const query = jest.fn(() => Promise.resolve({ state: 'denied' }));
    const getUserMedia = jest.fn(() => Promise.resolve(fakeStream));

    const helper = loadDiscoveryCamera({
      permissions: { query },
      mediaDevices: { getUserMedia },
    });

    const promise = helper.getDiscoveryCameraVideoStream();

    expect(query).not.toHaveBeenCalled();
    expect(getUserMedia).toHaveBeenCalledTimes(1);
    expect(getUserMedia).toHaveBeenCalledWith(helper.DISCOVERY_CAMERA_VIDEO_CONSTRAINTS);
    await expect(promise).resolves.toBe(fakeStream);
  });

  test('rejects with NotSupportedError when getUserMedia is unavailable', async () => {
    const helper = loadDiscoveryCamera({});

    await expect(helper.getDiscoveryCameraVideoStream()).rejects.toMatchObject({
      name: 'NotSupportedError',
    });
  });

  test('surfaces upload hint without mentioning camera settings', () => {
    const helper = loadDiscoveryCamera({});

    expect(helper.getDiscoveryCameraUnavailableMessage('tap Upload Photo instead.')).toBe(
      'Camera unavailable — tap Upload Photo instead.'
    );
    expect(helper.getDiscoveryCameraUnavailableMessage()).not.toMatch(/setting/i);
  });
});
