import React from 'react';
import {render, fireEvent} from '@testing-library/react-native';
import {SavedCommutesList} from '../src/components/SavedCommutesList';

const sampleCommutes = [
  {
    id: '1',
    label: 'Morning',
    destination: {
      id: 'dest',
      name: 'Office',
      coordinates: [0, 0] as [number, number],
    },
    preferredArrivalIso: '2024-04-01T12:00:00.000Z',
    bufferMinutes: 10,
  },
];

describe('SavedCommutesList', () => {
  it('renders saved commute items and handles selection', () => {
    const onSelect = jest.fn();
    const onDelete = jest.fn();
    const {getByText} = render(
      <SavedCommutesList
        savedCommutes={sampleCommutes}
        onSelect={onSelect}
        onDelete={onDelete}
      />,
    );

    fireEvent.press(getByText('Office'));
    expect(onSelect).toHaveBeenCalledWith('1');
  });
});
