import remarkValidateLinks from 'remark-validate-links';

/** The links between the documents: each must lead to a file, and to a heading, that exist. Web links are not followed. */
export default {
  plugins: [[remarkValidateLinks, { repository: false }]],
};
