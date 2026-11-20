/** The different categories, in the order they first appear. A filter shows for 2 or more. */
export const categoriesOf = (list: (string | undefined)[]) => [...new Set(list.filter((c): c is string => !!c))];
