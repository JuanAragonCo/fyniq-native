import { t } from '..';

describe('transformer tests', () => {
  it('transforms simple string key', () => {
    const transformer = t.object({
      name: t.string('firstName'),
    });

    const result = transformer.transform({
      firstName: 'William',
    });

    expect(result).toStrictEqual({
      name: 'William',
    });
  });

  it('transforms recursive string keys', () => {
    const transformer = t.object({
      firstName: t.string('user.firstName'),
      lastName: t.string('user.lastName'),
    });

    const result = transformer.transform({
      user: {
        firstName: 'William',
        lastName: 'Shakespeare',
      },
    });

    expect(result).toStrictEqual({
      firstName: 'William',
      lastName: 'Shakespeare',
    });
  });

  describe('string transformer', () => {
    it('returns empty string when undefined', () => {
      const transformer = t.object({
        name: t.string('fullName'),
      });

      const result = transformer.transform({
        fullName: undefined,
      });

      expect(result).toStrictEqual({ name: '' });
    });

    it('returns empty string when null', () => {
      const transformer = t.object({
        name: t.string('fullName'),
      });

      const result = transformer.transform({
        fullName: null,
      });

      expect(result).toStrictEqual({ name: '' });
    });

    it('returns empty string when empty string', () => {
      const transformer = t.object({
        name: t.string('fullName'),
      });

      const result = transformer.transform({
        fullName: '',
      });

      expect(result).toStrictEqual({ name: '' });
    });

    it('returns strigified number when number', () => {
      const transformer = t.object({
        age: t.string('age'),
      });

      const result = transformer.transform({
        age: 23,
      });

      expect(result).toStrictEqual({ age: '23' });
    });

    it('returns strigified boolean when boolean', () => {
      const transformer = t.object({
        isVerified: t.string('verified'),
        hasEmail: t.string('hasEmail'),
      });

      const result = transformer.transform({
        verified: false,
        hasEmail: true,
      });

      expect(result).toStrictEqual({ isVerified: 'false', hasEmail: 'true' });
    });

    it('returns stringified object when array', () => {
      const transformer = t.object({
        values: t.string('values'),
      });

      const result = transformer.transform({
        values: ['one', 'two', 'three'],
      });

      expect(result).toStrictEqual({
        values: '["one","two","three"]',
      });
    });
  });

  describe('boolean transformer', () => {
    it('returns falsy values as false', () => {
      const transformer = t.object({
        nullish: t.boolean('nullValue'),
        notDefined: t.boolean('undefinedValue'),
        zero: t.boolean('zero'),
        emptyString: t.boolean('stringValue'),
        boolean: t.boolean('boolean'),
      });

      const result = transformer.transform({
        nullValue: null,
        undefinedValue: undefined,
        zero: 0,
        stringValue: '',
        boolean: false,
      });

      expect(result).toStrictEqual({
        nullish: false,
        notDefined: false,
        zero: false,
        emptyString: false,
        boolean: false,
      });
    });

    it('returns truthy values as true', () => {
      const transformer = t.object({
        someString: t.boolean('someString'),
        boolean: t.boolean('boolean'),
      });

      const result = transformer.transform({
        someString: 'Some String',
        boolean: true,
      });

      expect(result).toStrictEqual({
        someString: true,
        boolean: true,
      });
    });

    it('returns false if is a falsy string', () => {
      const transformer = t.object({
        string1: t.boolean('string1'),
        string2: t.boolean('string2'),
        string3: t.boolean('string3'),
        string4: t.boolean('string4'),
      });

      const result = transformer.transform({
        string1: 'false',
        string2: 'FALSE',
        string3: 'False',
        string4: ' false ',
      });

      expect(result).toStrictEqual({
        string1: false,
        string2: false,
        string3: false,
        string4: false,
      });
    });
  });

  describe('array transformer', () => {
    it('returns an array when array', () => {
      const transformer = t.object({
        items: t.array('values'),
      });

      const result = transformer.transform({
        values: ['1', '2', false],
      });

      expect(result).toStrictEqual({
        items: ['1', '2', false],
      });
    });

    it('returns a formatted array when entity provided', () => {
      const transformer = t.object({
        items: t.array('values', t.string('')),
      });

      const result = transformer.transform({
        values: ['1', '2', false],
      });

      expect(result).toStrictEqual({
        items: ['1', '2', 'false'],
      });
    });
    it('returns string array from object array', () => {
      const transformer = t.object({
        names: t.array('users', t.string('fullName')),
      });

      const result = transformer.transform({
        users: [{ fullName: 'John' }, { fullName: 'Will' }, { fullName: 'Sarah' }],
      });

      expect(result).toStrictEqual({
        names: ['John', 'Will', 'Sarah'],
      });
    });
  });

  describe('number transformer', () => {
    it('returns NaN when is not a number', () => {
      const transformer = t.object({
        value: t.number('someValue'),
      });

      const result = transformer.transform({
        someValue: 'Some Value',
      });

      expect(result.value).toBeNaN();
    });

    it('returns number when available', () => {
      const transformer = t.object({
        value: t.number('someValue'),
      });

      const result = transformer.transform({
        someValue: 23,
      });

      expect(result.value).toBe(23);
    });
    it('returns NaN when undefined or null', () => {
      const transformer = t.object({
        missingValue: t.number('missing'),
        nullishValue: t.number('nullish'),
      });

      const result = transformer.transform({
        missing: undefined,
        nullish: null,
      });

      expect(result).toStrictEqual({
        missingValue: NaN,
        nullishValue: NaN,
      });
    });
  });

  describe('object transformer', () => {

    it('transforms a nested object', () => {

      const transformer = t.object({
        user: t.object({
          firstName: t.string('fname'),
          lastName: t.string('lname'),
          age: t.number('age')
        }, 'data')
      });

      const result = transformer.transform({
        data: {
          fname: 'John',
          age: '23'
        }
      });

      expect(result).toStrictEqual({
        user: {
          firstName: 'John',
          lastName: '',
          age: 23
        }
      })

    })

    it('transforms array nested array object', () => {

      const transformer = t.object({
        results: t.array('data', t.object({
          value: t.number('value')
        }))
      })

      const result = transformer.transform({
        data: [
          {
            value: 23
          },
          {
            value: '25'
          },
          {
            value: 52
          }
        ]
      })

      expect(result).toStrictEqual({
        results: [
          {
            value: 23
          },
          {
            value: 25
          },
          {
            value: 52
          }
        ]
      })

    })

    it('transforms array object', () => {

      const transformer = t.array(undefined, t.object({
        value: t.number('value')
      }));

      const result = transformer.transform([
        {
          value: 23
        },
        {
          value: '25'
        },
        {
          value: 52
        }
      ]);

      expect(result).toStrictEqual([
        {
          value: 23
        },
        {
          value: 25
        },
        {
          value: 52
        }
      ]);
    });

    it('transforms array into object', () => {

      const transformer = t.object({
        items: t.array(undefined, t.object({
          value1: t.string('value_one'),
          value2: t.number('value_two')
        }))
      })

      const result = transformer.transform([
        {
          'value_one': 1,
          'value_two': 2
        },
        {
          'value_one': 2,
          'value_two': 3
        },
        {
          'value_one': 4,
          'value_two': 5
        }
      ]);

      expect(result).toStrictEqual({
        items: [
          {
            value1: '1',
            value2: 2
          },
          {
            value1: '2',
            value2: 3
          },
          {
            value1: '4',
            value2: 5
          }

        ]
      })

    })

  })
});
