
import { useEffect, useRef, useState } from 'react'

const ICE_SERVERS = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' }
  ]
}

export function useCall(socket, currentUser) {
  const peerRef = useRef(null)
  const localStreamRef = useRef(null)

  const [callStatus, setCallStatus] = useState('idle')
  const [callType, setCallType] = useState(null)
  const [remoteUser, setRemoteUser] = useState(null)
  const [localStream, setLocalStream] = useState(null)
  const [remoteStream, setRemoteStream] = useState(null)

  useEffect(() => {
    if (!socket || !currentUser) return

    const handleIncomingCall = async ({ from, offer, type }) => {
      setRemoteUser(from)
      setCallType(type)
      setCallStatus('incoming')

      peerRef.current = createPeer(from)

      await peerRef.current.setRemoteDescription(
        new RTCSessionDescription(offer)
      )
    }

    const handleAnswered = async ({ answer }) => {
      if (peerRef.current) {
        await peerRef.current.setRemoteDescription(
          new RTCSessionDescription(answer)
        )
        setCallStatus('connected')
      }
    }

    const handleCandidate = async ({ candidate }) => {
      if (peerRef.current && candidate) {
        try {
          await peerRef.current.addIceCandidate(
            new RTCIceCandidate(candidate)
          )
        } catch (error) {
          console.error('Erreur ICE :', error)
        }
      }
    }

    const handleCallEnded = () => endCall(false)

    socket.on('call:incoming', handleIncomingCall)
    socket.on('call:answered', handleAnswered)
    socket.on('call:ice-candidate', handleCandidate)
    socket.on('call:ended', handleCallEnded)

    return () => {
      socket.off('call:incoming', handleIncomingCall)
      socket.off('call:answered', handleAnswered)
      socket.off('call:ice-candidate', handleCandidate)
      socket.off('call:ended', handleCallEnded)
    }
  }, [socket, currentUser])

  function createPeer(to) {
    const peer = new RTCPeerConnection(ICE_SERVERS)

    peer.onicecandidate = (event) => {
      if (event.candidate) {
        socket.emit('call:ice-candidate', {
          to,
          candidate: event.candidate
        })
      }
    }

    peer.ontrack = (event) => {
      setRemoteStream(event.streams[0])
    }

    peer.onconnectionstatechange = () => {
      if (peer.connectionState === 'connected') {
        setCallStatus('connected')
      }
    }

    return peer
  }

  async function startCall(to, type = 'audio') {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: type === 'video'
      })

      localStreamRef.current = stream
      setLocalStream(stream)
      setRemoteUser(to)
      setCallType(type)

      peerRef.current = createPeer(to)

      stream.getTracks().forEach((track) => {
        peerRef.current.addTrack(track, stream)
      })

      const offer = await peerRef.current.createOffer()
      await peerRef.current.setLocalDescription(offer)

      socket.emit('call:offer', {
        to,
        offer,
        type,
        from: currentUser.id
      })

      setCallStatus('calling')
    } catch (error) {
      console.error('Erreur lors de l’appel :', error)
      endCall()
      throw error
    }
  }

  async function answerCall() {
    if (!peerRef.current || !remoteUser) return

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: callType === 'video'
      })

      localStreamRef.current = stream
      setLocalStream(stream)

      stream.getTracks().forEach((track) => {
        peerRef.current.addTrack(track, stream)
      })

      const answer = await peerRef.current.createAnswer()
      await peerRef.current.setLocalDescription(answer)

      socket.emit('call:answer', {
        to: remoteUser,
        answer
      })

      setCallStatus('connected')
    } catch (error) {
      console.error('Erreur pour répondre :', error)
      endCall()
      throw error
    }
  }

  function endCall(notify = true) {
    if (notify && socket && remoteUser) {
      socket.emit('call:end', { to: remoteUser })
    }

    localStreamRef.current?.getTracks().forEach((track) => track.stop())
    peerRef.current?.close()

    peerRef.current = null
    localStreamRef.current = null

    setLocalStream(null)
    setRemoteStream(null)
    setRemoteUser(null)
    setCallType(null)
    setCallStatus('idle')
  }

  return {
    callStatus,
    callType,
    remoteUser,
    localStream,
    remoteStream,
    startCall,
    answerCall,
    endCall
  }
}
