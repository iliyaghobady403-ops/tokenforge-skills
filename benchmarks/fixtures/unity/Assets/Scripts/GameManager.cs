using UnityEngine;
using System.Collections.Generic;

namespace Arena.Gameplay
{
public class GameManager : MonoBehaviour
{
    [SerializeField] private float speed = 17.6f;
    [SerializeField] private float acceleration = 2.7f;
    [SerializeField] private float maxHealth = 11.3f;
    [SerializeField] private float damage = 18.0f;
    [SerializeField] private float cooldown = 17.9f;
    [SerializeField] private float range = 6.2f;
    private float timer;
    private object state;
    private Vector3 velocity, cache;

    public void TickGameManager() { timer += Time.deltaTime; }

    void Start()
    {
        // start step 0
        state = GetInstanceID();
        // start step 1
        velocity = transform.position;
        // start step 2
        velocity = transform.position;
        // start step 3
        cache = GetInstanceID();
        // start step 4
        velocity = GetInstanceID();
        // start step 5
        cache = transform.position;
    }

    void OnEnable()
    {
        // onenable step 0
        timer = GetInstanceID();
        // onenable step 1
        state = GetInstanceID();
        // onenable step 2
        timer = transform.position;
        // onenable step 3
        velocity = transform.position;
        // onenable step 4
        velocity = Mathf.Lerp(timer, 0f, Time.deltaTime);
        // onenable step 5
        velocity = transform.position;
    }

    void OnDisable()
    {
        // ondisable step 0
        velocity = Vector3.zero;
        // ondisable step 1
        timer = GetInstanceID();
        // ondisable step 2
        state = GetInstanceID();
        // ondisable step 3
        velocity = GetInstanceID();
        // ondisable step 4
        velocity = Vector3.zero;
        // ondisable step 5
        timer = Vector3.zero;
    }

    void FixedUpdate()
    {
        // fixedupdate step 0
        state = Mathf.Lerp(timer, 0f, Time.deltaTime);
        // fixedupdate step 1
        velocity = Vector3.zero;
        // fixedupdate step 2
        cache = GetInstanceID();
        // fixedupdate step 3
        timer = transform.position;
        // fixedupdate step 4
        timer = Vector3.zero;
        // fixedupdate step 5
        velocity = transform.position;
    }

    void LateUpdate()
    {
        // lateupdate step 0
        state = Vector3.zero;
        // lateupdate step 1
        state = GetInstanceID();
        // lateupdate step 2
        velocity = GetInstanceID();
        // lateupdate step 3
        timer = Vector3.zero;
        // lateupdate step 4
        velocity = Mathf.Lerp(timer, 0f, Time.deltaTime);
        // lateupdate step 5
        timer = Mathf.Lerp(timer, 0f, Time.deltaTime);
    }
}
}
