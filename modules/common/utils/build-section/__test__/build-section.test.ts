import { buildSections } from "../build-section";

describe("Build section", () => {

  it ('returns default value when all elements are zero', () => {
    const [sections, min, max] = buildSections([], 0);

    expect(sections).toStrictEqual([]);
    expect(min).toStrictEqual(0);
    expect(max).toStrictEqual(10);
  })

  it('returns secions for zero limits', () => {
    const [sections, min, max] = buildSections([], 20);

    expect(sections).toStrictEqual([]);
    expect(min).toBe(0);
    expect(max).toBe(100)
  })

  it('returns secions for one limit under spending', () => {
    const [sections, min, max] = buildSections([{
      id: 'id',
      amount: 30,
      name: 'name',
      color: 'red'
    }], 236);

    expect(sections).toStrictEqual([
      {
        color: 'red',
        value: 30,
        label: 'name'
      }
    ]);
    expect(min).toBe(0);
    expect(max).toBe(1000)
  })

  it('returns secions for one limit over spending', () => {
    const [sections, min, max] = buildSections([{
      id: 'id',
      amount: 270,
      name: 'name',
      color: 'red'
    }], 260);

    expect(sections).toStrictEqual([
      {
        color: 'red',
        value: 270,
        label: 'name'
      }
    ]);
    expect(min).toBe(0);
    expect(max).toBe(300)
  });

  it('returns sections for multiple limits under spending', () => {
    const [sections, min, max] = buildSections([{
      id: 'id1',
      amount: 30,
      name: 'name',
      color: 'red'
    }, {
      id: 'id2',
      amount: 20,
      name: 'name',
      color: 'green'
    }, {
      id: 'id3',
      amount: 10,
      name: 'name',
      color: 'blue'
    }], 90);

    expect(sections).toStrictEqual([
      {
        color: 'blue',
        value: 10,
        label: 'name'
      }, {
        color: 'green',
        value: 20,
        label: 'name'
      }, {
        color: 'red',
        value: 30,
        label: 'name'
      }
    ]);
    expect(min).toBe(0);
    expect(max).toBe(100)
  })

  it('returns sections for multiple limits over spending', () => {
    const [sections, min, max] = buildSections([{
      id: 'id1',
      amount: 90,
      name: 'name',
      color: 'red'
    }, {
      id: 'id2',
      amount: 50,
      name: 'name',
      color: 'green'
    }, {
      id: 'id3',
      amount: 10,
      name: 'name',
      color: 'blue'
    }], 30);

    expect(sections).toStrictEqual([{
      value: 10,
      label: 'name',
      color: 'blue'
    }, {
      value: 50,
      label: 'name',
      color: 'green'
    }, {
      value: 90,
      label: 'name',
      color: 'red'
    }]);
    expect(min).toBe(0);
    expect(max).toBe(100)
  });

});
