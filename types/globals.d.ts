declare module 'firebase' {
  const firebase: any;
  export default firebase;
}

declare module 'firebase/*' {
  const content: any;
  export default content;
}