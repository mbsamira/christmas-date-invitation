// Reuse the original pups, including their blink, tilt and tail animations.
function guideButton(button, luna, label) {
  button.classList.add('guided')
  button.classList.toggle('rose', luna)
  button.innerHTML = pup(luna)
  button.append(label)
}
